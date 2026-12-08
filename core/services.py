"""Business logic shared by the API views."""
from __future__ import annotations

from datetime import date, datetime, timedelta

from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.dateparse import parse_date

from . import risk
from .models import (
    Attendance,
    Case,
    Center,
    Child,
    HomeVisit,
    HouseholdEvent,
    IllnessEvent,
    Measurement,
    RationPickup,
    SyncOp,
)


# --------------------------------------------------------------------------
# Access scoping (DPDP: workers only ever see their own centre's children)
# --------------------------------------------------------------------------
def role_of(user) -> str:
    return getattr(getattr(user, "profile", None), "role", "aww")


def scope_centers(user):
    prof = getattr(user, "profile", None)
    if prof is None:
        return Center.objects.none()
    if prof.role == "aww":
        return Center.objects.filter(pk=prof.center_id)
    if prof.role == "supervisor":
        return Center.objects.filter(supervisor=user)
    if prof.role == "cdpo":
        return Center.objects.filter(district=prof.district) if prof.district else Center.objects.all()
    return Center.objects.none()


def scope_children(user):
    return Child.objects.filter(center__in=scope_centers(user), active=True)


# --------------------------------------------------------------------------
# Risk + closed-loop case handling
# --------------------------------------------------------------------------
@transaction.atomic
def refresh_risk(child: Child, today: date | None = None) -> Child:
    res = risk.assess(child, today)
    child.risk_level = res["level"]
    child.risk_score = res["score"]
    child.risk_reasons = res["reasons"]
    child.risk_action = res["action"]
    child.risk_updated = timezone.now()
    child.save(update_fields=["risk_level", "risk_score", "risk_reasons", "risk_action", "risk_updated"])

    open_case = child.cases.filter(closed_at__isnull=True).first()
    if res["level"] == "green":
        if open_case and open_case.stage in (Case.VISITED, Case.REFERRED):
            open_case.stage = Case.RECOVERED
            open_case.closed_at = timezone.now()
            open_case.last_action_at = timezone.now()
            open_case.save()
        elif open_case and open_case.stage == Case.FLAGGED:
            open_case.delete()  # false alarm cleared before anyone acted
    else:
        if open_case is None:
            try:
                Case.objects.create(child=child, risk_level=res["level"])
            except IntegrityError:
                pass
        elif LEVEL(res["level"]) > LEVEL(open_case.risk_level):
            open_case.risk_level = res["level"]
            open_case.save(update_fields=["risk_level"])
    return child


def LEVEL(level: str) -> int:
    return risk.LEVEL_RANK[level]


# --------------------------------------------------------------------------
# Serialisation
# --------------------------------------------------------------------------
def case_dict(case: Case | None):
    if not case:
        return None
    return {
        "id": case.id,
        "stage": case.stage,
        "opened_at": case.opened_at.date().isoformat(),
        "idle_days": case.idle_days(),
        "escalation": Case.ESCALATION[case.escalation_level()],
    }


def child_summary(c: Child, today: date | None = None) -> dict:
    today = today or date.today()
    case = c.cases.filter(closed_at__isnull=True).first()
    last_visit = c.visits.first()
    return {
        "id": c.id,
        "uuid": c.client_uuid,
        "name": c.name,
        "sex": c.sex,
        "age_months": c.age_months(today),
        "center_id": c.center_id,
        "risk": {
            "level": c.risk_level,
            "score": c.risk_score,
            "reasons": c.risk_reasons,
            "action": c.risk_action,
        },
        "case": case_dict(case),
        "last_visit": last_visit.date.isoformat() if last_visit else None,
    }


def child_detail(c: Child, today: date | None = None) -> dict:
    today = today or date.today()
    d = child_summary(c, today)
    d.update(
        {
            "dob": c.dob.isoformat(),
            "mother_name": c.mother_name,
            "mother_id": c.mother_id,
            "phone": c.guardian_phone,
            "birth_weight_kg": c.birth_weight_kg,
            "growth": [
                {"date": m.date.isoformat(), "weight": m.weight_kg, "height": m.height_cm, "muac": m.muac_cm}
                for m in c.measurements.order_by("-date", "-id")[:10]
            ][::-1],
            "attendance": [
                {"date": a.date.isoformat(), "present": a.present}
                for a in c.attendance.filter(date__gte=today - timedelta(days=30))
            ],
            "rations": [
                {"month": r.month.isoformat(), "collected": r.collected} for r in c.rations.all()[:4]
            ],
            "illness": [{"date": i.date.isoformat(), "kind": i.kind} for i in c.illnesses.all()[:5]],
            "household": [{"date": h.date.isoformat(), "kind": h.kind} for h in c.household_events.all()[:5]],
            "visits": [
                {
                    "date": v.date.isoformat(),
                    "outcome": v.outcome,
                    "illness": v.illness_present,
                    "feeding_ok": v.feeding_ok,
                    "hygiene_ok": v.hygiene_ok,
                }
                for v in c.visits.all()[:5]
            ],
        }
    )
    return d


# --------------------------------------------------------------------------
# Offline sync: one idempotent write endpoint for every client action
# --------------------------------------------------------------------------
class OpError(Exception):
    pass


def _date(v, default=None):
    if not v:
        return default or date.today()
    d = parse_date(str(v)[:10])
    if not d:
        raise OpError("bad date")
    if d > date.today() + timedelta(days=1):
        raise OpError("date in future")
    return d


def _num(v, lo, hi, name):
    if v in (None, ""):
        return None
    try:
        f = float(v)
    except (TypeError, ValueError):
        raise OpError(f"bad {name}")
    if not (lo <= f <= hi):
        raise OpError(f"{name} out of range")
    return f


def _find_child(user, ref) -> Child:
    qs = scope_children(user)
    if isinstance(ref, int) or (isinstance(ref, str) and ref.isdigit()):
        c = qs.filter(pk=int(ref)).first()
    else:
        c = qs.filter(client_uuid=str(ref)).first()
    if not c:
        raise OpError("child not found")
    return c


def apply_op(user, op: dict) -> Child | None:
    kind = op.get("type")
    p = op.get("payload") or {}

    if kind == "child_create":
        prof = user.profile
        if prof.role != "aww" or not prof.center_id:
            raise OpError("only an Anganwadi worker can add children")
        name = (p.get("name") or "").strip()
        if not name:
            raise OpError("name required")
        dob = _date(p.get("dob"))
        child = Child.objects.create(
            center_id=prof.center_id,
            name=name[:120],
            sex=p.get("sex") if p.get("sex") in ("M", "F") else "F",
            dob=dob,
            mother_name=(p.get("mother_name") or "")[:120],
            mother_id=(p.get("mother_id") or "")[:40],
            guardian_phone=(p.get("phone") or "")[:20],
            birth_weight_kg=_num(p.get("birth_weight_kg"), 0.5, 6, "birth weight"),
            client_uuid=op.get("child") if isinstance(op.get("child"), str) and not str(op.get("child")).isdigit() else None,
        )
        return refresh_risk(child)

    child = _find_child(user, op.get("child"))

    if kind == "attendance":
        Attendance.objects.update_or_create(
            child=child, date=_date(p.get("date")), defaults={"present": bool(p.get("present", True))}
        )
    elif kind == "measurement":
        w = _num(p.get("weight_kg"), 1, 30, "weight")
        h = _num(p.get("height_cm"), 30, 130, "height")
        m = _num(p.get("muac_cm"), 5, 25, "muac")
        z = _num(p.get("wfh_z"), -8, 8, "z")
        if w is None and h is None and m is None:
            raise OpError("empty measurement")
        Measurement.objects.create(
            child=child, date=_date(p.get("date")), weight_kg=w, height_cm=h, muac_cm=m, wfh_z=z, recorded_by=user
        )
    elif kind == "ration":
        d = _date(p.get("date"))
        collected = bool(p.get("collected", True))
        RationPickup.objects.update_or_create(
            child=child,
            month=d.replace(day=1),
            defaults={"collected": collected, "collected_on": d if collected else None},
        )
    elif kind == "illness":
        k = p.get("kind")
        if k not in dict(IllnessEvent.KINDS):
            raise OpError("bad illness kind")
        IllnessEvent.objects.create(child=child, date=_date(p.get("date")), kind=k, note=(p.get("note") or "")[:240])
    elif kind == "household":
        k = p.get("kind")
        if k not in dict(HouseholdEvent.KINDS):
            raise OpError("bad household kind")
        HouseholdEvent.objects.create(child=child, date=_date(p.get("date")), kind=k, note=(p.get("note") or "")[:240])
    elif kind == "visit":
        outcome = p.get("outcome") or HomeVisit.COUNSELLED
        if outcome not in dict(HomeVisit.OUTCOMES):
            raise OpError("bad outcome")
        HomeVisit.objects.create(
            child=child,
            worker=user,
            date=_date(p.get("date")),
            illness_present=bool(p.get("illness_present", False)),
            feeding_ok=bool(p.get("feeding_ok", True)),
            hygiene_ok=bool(p.get("hygiene_ok", True)),
            outcome=outcome,
            note=(p.get("note") or "")[:1000],
        )
        if p.get("illness_present") and p.get("illness_kind") in dict(IllnessEvent.KINDS):
            IllnessEvent.objects.create(child=child, date=_date(p.get("date")), kind=p["illness_kind"])
        _advance_case(child, outcome)
    else:
        raise OpError(f"unknown op type {kind!r}")

    return refresh_risk(child)


def _advance_case(child: Child, outcome: str):
    case = child.cases.filter(closed_at__isnull=True).first()
    if not case:
        return
    now = timezone.now()
    case.last_action_at = now
    if outcome == HomeVisit.REFERRED:
        case.stage = Case.REFERRED
    elif outcome == HomeVisit.RECOVERED:
        case.stage = Case.RECOVERED
        case.closed_at = now
    elif case.stage == Case.FLAGGED:
        case.stage = Case.VISITED
    case.save()


def run_ops(user, ops: list[dict]):
    """Apply a batch of offline ops. Each op is atomic and idempotent by op_id."""
    results = []
    touched: dict[int, Child] = {}
    for op in ops[:500]:
        op_id = str(op.get("op_id") or "")
        if not op_id:
            results.append({"op_id": op_id, "status": "error", "error": "missing op_id"})
            continue
        if SyncOp.objects.filter(op_id=op_id).exists():
            results.append({"op_id": op_id, "status": "duplicate"})
            continue
        try:
            with transaction.atomic():
                child = apply_op(user, op)
                SyncOp.objects.create(op_id=op_id, user=user, kind=str(op.get("type"))[:20])
            if child:
                touched[child.id] = child
            results.append({"op_id": op_id, "status": "ok", "child_id": child.id if child else None})
        except OpError as e:
            results.append({"op_id": op_id, "status": "error", "error": str(e)})
        except Exception:  # never let one bad op poison the batch
            results.append({"op_id": op_id, "status": "error", "error": "server error"})
    return results, list(touched.values())


# --------------------------------------------------------------------------
# Today's visit list
# --------------------------------------------------------------------------
def today_list(user, today: date | None = None, limit: int = 3):
    today = today or date.today()
    kids = scope_children(user).exclude(risk_level="green")
    visited_today = set(HomeVisit.objects.filter(child__in=kids, date=today).values_list("child_id", flat=True))
    pending = [c for c in kids if c.id not in visited_today]
    pending.sort(key=lambda c: (-risk.LEVEL_RANK[c.risk_level], -c.risk_score, c.name))
    return pending[:limit], len(pending), len(visited_today)
