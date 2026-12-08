from collections import defaultdict
from datetime import date, timedelta

from django.contrib.auth import authenticate
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, parser_classes, permission_classes, throttle_classes
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from . import importer, services
from .models import Case, Center, Child


class LoginThrottle(AnonRateThrottle):
    rate = "20/min"


def _profile_dict(user):
    p = user.profile
    return {
        "username": user.get_username(),
        "name": user.get_full_name() or user.get_username(),
        "role": p.role,
        "language": p.language,
        "center": (
            {"id": p.center_id, "name": p.center.name, "village": p.center.village} if p.center_id else None
        ),
    }


@api_view(["POST"])
@permission_classes([])
@throttle_classes([LoginThrottle])
def login(request):
    user = authenticate(username=request.data.get("username", ""), password=request.data.get("password", ""))
    if not user or not hasattr(user, "profile"):
        return Response({"error": "invalid_credentials"}, status=400)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "profile": _profile_dict(user)})


@api_view(["POST"])
def logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response({"ok": True})


@api_view(["GET", "PATCH"])
def me(request):
    if request.method == "PATCH":
        lang = request.data.get("language")
        if lang in ("en", "hi", "mr", "bn"):
            request.user.profile.language = lang
            request.user.profile.save(update_fields=["language"])
    return Response(_profile_dict(request.user))


@api_view(["GET"])
def bootstrap(request):
    """Everything an Anganwadi worker needs to work offline for the day."""
    user = request.user
    role = services.role_of(user)
    today = date.today()
    out = {"profile": _profile_dict(user), "today": today.isoformat(), "children": []}
    if role == "aww":
        kids = services.scope_children(user).prefetch_related("cases")
        out["children"] = [services.child_detail(c, today) for c in kids]
        top, pending, done = services.today_list(user, today)
        out["today_ids"] = [c.id for c in top]
        out["pending"] = pending
        out["done_today"] = done
    out["server_time"] = timezone.now().isoformat()
    return Response(out)


@api_view(["POST"])
def sync(request):
    ops = request.data.get("ops") or []
    if not isinstance(ops, list):
        return Response({"error": "ops must be a list"}, status=400)
    results, touched = services.run_ops(request.user, ops)
    return Response(
        {
            "results": results,
            "children": [services.child_detail(c) for c in touched],
            "server_time": timezone.now().isoformat(),
        }
    )


@api_view(["GET"])
def child_view(request, pk):
    child = services.scope_children(request.user).filter(pk=pk).first()
    if not child:
        return Response({"error": "not_found"}, status=404)
    return Response(services.child_detail(child))


@api_view(["GET"])
def children_list(request):
    qs = services.scope_children(request.user)
    level = request.query_params.get("risk")
    if level in ("red", "yellow", "green"):
        qs = qs.filter(risk_level=level)
    center = request.query_params.get("center")
    if center and center.isdigit():
        qs = qs.filter(center_id=int(center))
    qs = qs.order_by("-risk_score", "name")[:200]
    return Response({"children": [services.child_summary(c) for c in qs]})


@api_view(["GET"])
def dashboard(request):
    """Supervisor / CDPO / AWW overview. Role decides the scope."""
    user = request.user
    centers = services.scope_centers(user)
    kids = services.scope_children(user)
    totals = kids.aggregate(
        total=Count("id"),
        red=Count("id", filter=Q(risk_level="red")),
        yellow=Count("id", filter=Q(risk_level="yellow")),
        green=Count("id", filter=Q(risk_level="green")),
    )
    per_center = []
    stats = {
        r["center_id"]: r
        for r in kids.values("center_id").annotate(
            total=Count("id"),
            red=Count("id", filter=Q(risk_level="red")),
            yellow=Count("id", filter=Q(risk_level="yellow")),
        )
    }
    open_cases = Case.objects.filter(child__in=kids, closed_at__isnull=True).select_related("child")
    esc_by_center = defaultdict(int)
    escalated = []
    stage_counts = defaultdict(int)
    for cs in open_cases:
        stage_counts[cs.stage] += 1
        lvl = cs.escalation_level()
        if lvl > 0:
            esc_by_center[cs.child.center_id] += 1
            escalated.append(
                {
                    "child_id": cs.child_id,
                    "name": cs.child.name,
                    "center_id": cs.child.center_id,
                    "stage": cs.stage,
                    "idle_days": cs.idle_days(),
                    "escalation": Case.ESCALATION[lvl],
                    "risk": cs.child.risk_level,
                }
            )
    for c in centers:
        s = stats.get(c.id, {})
        per_center.append(
            {
                "id": c.id,
                "name": c.name,
                "village": c.village,
                "lat": c.lat,
                "lng": c.lng,
                "total": s.get("total", 0),
                "red": s.get("red", 0),
                "yellow": s.get("yellow", 0),
                "escalated": esc_by_center.get(c.id, 0),
            }
        )
    per_center.sort(key=lambda r: (-r["red"], -r["yellow"]))
    escalated.sort(key=lambda r: -r["idle_days"])
    recovered_30 = Case.objects.filter(
        child__in=kids, stage="recovered", closed_at__gte=timezone.now() - timedelta(days=30)
    ).count()
    return Response(
        {
            "role": services.role_of(user),
            "totals": totals,
            "centers": per_center,
            "stages": {s: stage_counts.get(s, 0) for s in ("flagged", "visited", "referred")},
            "recovered_30d": recovered_30,
            "escalated": escalated[:25],
            "priority": [services.child_summary(c) for c in kids.filter(risk_level="red").order_by("-risk_score")[:10]],
        }
    )


@api_view(["POST"])
@parser_classes([MultiPartParser, JSONParser])
def import_csv(request):
    user = request.user
    f = request.FILES.get("file")
    if not f:
        return Response({"error": "file required"}, status=400)
    if f.size > 10 * 1024 * 1024:
        return Response({"error": "file too large"}, status=400)
    center_id = request.data.get("center")
    centers = services.scope_centers(user)
    center = centers.filter(pk=center_id).first() if center_id else centers.first()
    if not center:
        return Response({"error": "center not in your scope"}, status=403)
    return Response(importer.import_csv(f, center, user))
