"""Poshan Tracker / RCH CSV ingestion with Mother-ID + fuzzy name matching."""
from __future__ import annotations

import csv
import io
from datetime import date
from difflib import SequenceMatcher

from django.utils.dateparse import parse_date

from .models import Attendance, Center, Child, Measurement, RationPickup
from .services import refresh_risk

ALIASES = {
    "child_name": ["child_name", "name", "beneficiary_name", "child"],
    "mother_id": ["mother_id", "mother_rch_id", "rch_id", "mcts_id"],
    "mother_name": ["mother_name", "mother"],
    "dob": ["dob", "date_of_birth", "birth_date"],
    "sex": ["sex", "gender"],
    "date": ["date", "measurement_date", "weighing_date"],
    "weight_kg": ["weight_kg", "weight"],
    "height_cm": ["height_cm", "height", "length_cm"],
    "muac_cm": ["muac_cm", "muac"],
    "wfh_z": ["wfh_z", "whz", "wfh_zscore"],
    "thr_collected": ["thr_collected", "thr", "ration_collected"],
    "present": ["present", "attendance"],
}


def _norm(s: str) -> str:
    return " ".join((s or "").lower().split())


def _ratio(a: str, b: str) -> float:
    return SequenceMatcher(None, _norm(a), _norm(b)).ratio()


def _pick(row: dict, key: str):
    for alias in ALIASES[key]:
        if alias in row and str(row[alias]).strip() != "":
            return str(row[alias]).strip()
    return None


def _f(v):
    try:
        return float(v) if v not in (None, "") else None
    except ValueError:
        return None


def _truthy(v):
    return str(v).strip().lower() in ("1", "y", "yes", "true", "t", "हाँ", "हां")


def match_child(center: Center, name: str, mother_id: str | None, dob: date | None):
    kids = list(Child.objects.filter(center=center, active=True))
    if mother_id:
        same_mother = [c for c in kids if c.mother_id and c.mother_id == mother_id]
        best = max(same_mother, key=lambda c: _ratio(c.name, name), default=None)
        if best and _ratio(best.name, name) >= 0.6:
            return best
    cands = [c for c in kids if dob is None or c.dob == dob]
    best = max(cands, key=lambda c: _ratio(c.name, name), default=None)
    if best and _ratio(best.name, name) >= 0.85:
        return best
    return None


def import_csv(fileobj, center: Center, user) -> dict:
    text = fileobj.read()
    if isinstance(text, bytes):
        text = text.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    reader.fieldnames = [(h or "").strip().lower().replace(" ", "_") for h in (reader.fieldnames or [])]

    stats = {"rows": 0, "children_created": 0, "children_matched": 0, "measurements": 0, "skipped": 0, "errors": []}
    touched: dict[int, Child] = {}

    for i, row in enumerate(reader, start=2):
        stats["rows"] += 1
        if stats["rows"] > 20000:
            stats["errors"].append("row limit (20000) reached")
            break
        name = _pick(row, "child_name")
        if not name:
            stats["skipped"] += 1
            continue
        mother_id = _pick(row, "mother_id")
        dob = parse_date(_pick(row, "dob") or "") if _pick(row, "dob") else None
        child = match_child(center, name, mother_id, dob)
        if child:
            stats["children_matched"] += 1
        else:
            if not dob:
                stats["skipped"] += 1
                stats["errors"].append(f"row {i}: new child '{name}' needs dob")
                continue
            sex = (_pick(row, "sex") or "F")[:1].upper()
            child = Child.objects.create(
                center=center,
                name=name[:120],
                sex=sex if sex in ("M", "F") else "F",
                dob=dob,
                mother_id=(mother_id or "")[:40],
                mother_name=(_pick(row, "mother_name") or "")[:120],
            )
            stats["children_created"] += 1
        mdate = parse_date(_pick(row, "date") or "") or date.today()
        w, h, m, z = (_f(_pick(row, k)) for k in ("weight_kg", "height_cm", "muac_cm", "wfh_z"))
        if any(v is not None for v in (w, h, m, z)):
            Measurement.objects.get_or_create(
                child=child,
                date=mdate,
                defaults={"weight_kg": w, "height_cm": h, "muac_cm": m, "wfh_z": z, "source": "csv", "recorded_by": user},
            )
            stats["measurements"] += 1
        thr = _pick(row, "thr_collected")
        if thr is not None:
            RationPickup.objects.update_or_create(
                child=child,
                month=mdate.replace(day=1),
                defaults={"collected": _truthy(thr), "collected_on": mdate if _truthy(thr) else None},
            )
        pres = _pick(row, "present")
        if pres is not None:
            Attendance.objects.update_or_create(child=child, date=mdate, defaults={"present": _truthy(pres)})
        touched[child.id] = child

    for c in touched.values():
        refresh_risk(c)
    stats["errors"] = stats["errors"][:20]
    return stats
