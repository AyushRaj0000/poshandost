"""
PoshanSetu risk engine.

Layer 1  WHO standards   MUAC < 11.5 cm / WFH z < -3  => SAM (red)
                         MUAC 11.5-12.5 cm / WFH z -3..-2 => MAM (yellow)
Layer 2  Velocity/trend  weight stagnation or loss, absence streak, late/missed
                         THR, recent diarrhoea / fever, household shocks
Layer 3  Explainable     every result carries machine-readable reason codes with
                         parameters. The client turns them into plain spoken-
                         language text in the worker's own language, so the
                         engine never needs translating.

The engine is deliberately a plain, deterministic rule set: an ML model can be
trained on the same features later and slotted in as an extra score, but the
rules stay as the explainable floor.
"""
from __future__ import annotations

from datetime import date, timedelta

LEVEL_RANK = {"green": 0, "yellow": 1, "red": 2}

# Tunable thresholds (state-level overrides can replace this dict).
CONFIG = {
    "muac_sam": 11.5,
    "muac_mam": 12.5,
    "wfh_sam": -3.0,
    "wfh_mam": -2.0,
    "muac_fresh_days": 45,
    "min_weigh_gap_days": 10,
    "velocity_window_days": 28,
    "absent_watch": 4,
    "absent_alert": 6,
    "thr_late_day": 15,
    "yellow_threshold": 3,
    "not_weighed_days": 45,
    "illness_window_days": 14,
    "household_window_days": 60,
    "stagnant_eps_kg": 0.01,
}


def _add(reasons, code, points, **params):
    reasons.append({"code": code, "points": points, "params": params})


def assess(child, today: date | None = None, cfg: dict | None = None) -> dict:
    cfg = {**CONFIG, **(cfg or {})}
    today = today or date.today()
    age = child.age_months(today)
    reasons: list[dict] = []
    red_flags: list[str] = []

    # ---------------- Layer 1: WHO standards ----------------
    meas = list(child.measurements.order_by("-date", "-id")[:12])
    fresh = [m for m in meas if (today - m.date).days <= cfg["muac_fresh_days"]]

    muac_m = next((m for m in fresh if m.muac_cm is not None), None)
    if muac_m and age >= 6:
        if muac_m.muac_cm < cfg["muac_sam"]:
            red_flags.append("muac_sam")
            _add(reasons, "muac_sam", 10, muac=round(muac_m.muac_cm, 1))
        elif muac_m.muac_cm <= cfg["muac_mam"]:
            _add(reasons, "muac_mam", 4, muac=round(muac_m.muac_cm, 1))

    z_m = next((m for m in fresh if m.wfh_z is not None), None)
    if z_m:
        if z_m.wfh_z < cfg["wfh_sam"]:
            red_flags.append("wfh_sam")
            _add(reasons, "wfh_sam", 10, z=round(z_m.wfh_z, 1))
        elif z_m.wfh_z < cfg["wfh_mam"]:
            _add(reasons, "wfh_mam", 4, z=round(z_m.wfh_z, 1))

    danger = child.illnesses.filter(kind__in=["danger", "breathing"], date__gte=today - timedelta(days=3)).first()
    if danger:
        red_flags.append("danger_sign")
        _add(reasons, "danger_sign", 10)

    # ---------------- Layer 2: velocity & trend ----------------
    weights = []
    seen = set()
    for m in meas:
        if m.weight_kg is not None and m.date not in seen:
            seen.add(m.date)
            weights.append(m)
    if weights:
        latest = weights[0]
        days_since = (today - latest.date).days
        if days_since >= cfg["not_weighed_days"]:
            _add(reasons, "not_weighed", 1, days=days_since)
        baseline = next((w for w in weights[1:] if (latest.date - w.date).days >= cfg["velocity_window_days"]), None)
        if baseline is None and len(weights) > 1 and (latest.date - weights[1].date).days >= cfg["min_weigh_gap_days"]:
            baseline = weights[1]
        if baseline is not None and days_since <= cfg["not_weighed_days"]:
            gap = (latest.date - baseline.date).days
            delta = latest.weight_kg - baseline.weight_kg
            if delta < -cfg["stagnant_eps_kg"]:
                _add(reasons, "weight_loss", 4, grams=int(round(-delta * 1000)), days=gap)
            elif abs(delta) <= cfg["stagnant_eps_kg"]:
                _add(reasons, "weight_stagnant", 3, days=gap)
    elif age >= 3:
        _add(reasons, "not_weighed", 1, days=None)

    att = list(child.attendance.filter(date__gte=today - timedelta(days=21)).order_by("-date"))
    if att and (today - att[0].date).days <= 3:
        streak = 0
        for a in att:
            if a.present:
                break
            streak += 1
        if streak >= cfg["absent_alert"]:
            _add(reasons, "absent_streak", 3, days=streak)
        elif streak >= cfg["absent_watch"]:
            _add(reasons, "absent_streak", 2, days=streak)

    # THR is for 6 months - 3 years.
    if 6 <= age < 36 and (today - child.created_at.date()).days > 20:
        this_month = today.replace(day=1)
        prev_month = (this_month - timedelta(days=1)).replace(day=1)
        got = {r.month: r.collected for r in child.rations.filter(month__in=[this_month, prev_month])}
        if today.day >= cfg["thr_late_day"] and not got.get(this_month, False):
            _add(reasons, "thr_late", 3, days=(today - this_month).days)
        elif not got.get(prev_month, False):
            _add(reasons, "thr_missed", 3, days=(today - prev_month).days)

    recent_ill = child.illnesses.filter(date__gte=today - timedelta(days=cfg["illness_window_days"])).exclude(
        kind__in=["danger", "breathing"]
    )
    kinds = {i.kind for i in recent_ill}
    if "diarrhea" in kinds:
        _add(reasons, "diarrhea", 2)
    elif kinds:
        _add(reasons, "illness", 1, kind=sorted(kinds)[0])

    hh = child.household_events.filter(date__gte=today - timedelta(days=cfg["household_window_days"])).first()
    if hh:
        _add(reasons, "household", 1, kind=hh.kind)

    if child.birth_weight_kg and child.birth_weight_kg < 2.5 and age < 24:
        _add(reasons, "low_birth_weight", 1)

    # ---------------- Level + action ----------------
    score = sum(r["points"] for r in reasons)
    if red_flags:
        level = "red"
    elif score >= cfg["yellow_threshold"]:
        level = "yellow"
    else:
        level = "green"

    reasons.sort(key=lambda r: -r["points"])
    action = _action(level, red_flags, reasons)
    return {"level": level, "score": score, "reasons": reasons, "action": action}


def _action(level: str, red_flags: list[str], reasons: list[dict]) -> str:
    if level == "green":
        return "routine"
    if level == "red":
        return "refer_phc_now" if "danger_sign" in red_flags else "refer_nrc"
    codes = [r["code"] for r in reasons]
    if "diarrhea" in codes:
        return "ors_and_feed"
    if "thr_late" in codes or "thr_missed" in codes:
        return "deliver_ration"
    if "weight_loss" in codes or "weight_stagnant" in codes or "muac_mam" in codes or "wfh_mam" in codes:
        return "feed_counsel_reweigh"
    if "absent_streak" in codes:
        return "visit_absent"
    if "not_weighed" in codes:
        return "weigh_child"
    return "home_visit"
