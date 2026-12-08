import io
from datetime import date, timedelta

from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from . import risk
from .models import Attendance, Case, Center, Child, IllnessEvent, Measurement, RationPickup, WorkerProfile
from .services import refresh_risk

TODAY = date.today()


def mk_child(center, age_m=14, name="Test"):
    return Child.objects.create(
        center=center, name=name, dob=TODAY - timedelta(days=int(age_m * 30.4)),
        created_at=timezone.now() - timedelta(days=100),
    )


class Base(TestCase):
    def setUp(self):
        from django.core.cache import cache
        cache.clear()  # login throttle is per-minute; keep tests independent
        self.sup = User.objects.create_user("sup", password="pw123456")
        self.c1 = Center.objects.create(name="C1", village="V1", district="D", supervisor=self.sup)
        self.c2 = Center.objects.create(name="C2", village="V2", district="D", supervisor=self.sup)
        self.other = Center.objects.create(name="C3", village="V3", district="X")
        self.aww = User.objects.create_user("aww", password="pw123456")
        WorkerProfile.objects.create(user=self.aww, role="aww", center=self.c1)
        WorkerProfile.objects.create(user=self.sup, role="supervisor")
        self.api = APIClient()
        tok = self.api.post("/api/auth/login", {"username": "aww", "password": "pw123456"}, format="json").data["token"]
        self.api.credentials(HTTP_AUTHORIZATION=f"Token {tok}")

    def weights(self, child, vals):
        for off, w in vals:
            Measurement.objects.create(child=child, date=TODAY - timedelta(days=off), weight_kg=w)


class RiskEngineTests(Base):
    def test_muac_below_11_5_is_red(self):
        c = mk_child(self.c1, 10)
        Measurement.objects.create(child=c, date=TODAY - timedelta(days=2), muac_cm=11.2)
        res = risk.assess(c)
        self.assertEqual(res["level"], "red")
        self.assertEqual(res["action"], "refer_nrc")

    def test_muac_mam_band_is_yellow(self):
        c = mk_child(self.c1, 20)
        Measurement.objects.create(child=c, date=TODAY - timedelta(days=2), muac_cm=12.0)
        self.assertEqual(risk.assess(c)["level"], "yellow")

    def test_muac_ignored_under_six_months(self):
        c = mk_child(self.c1, 4)
        Measurement.objects.create(child=c, date=TODAY - timedelta(days=2), muac_cm=10.0)
        self.assertEqual(risk.assess(c)["level"], "green")

    def test_flat_weight_over_30_days_is_caught_while_still_in_green_band(self):
        c = mk_child(self.c1, 18)
        self.weights(c, [(60, 8.2), (30, 8.2), (2, 8.2)])
        res = risk.assess(c)
        self.assertEqual(res["level"], "yellow")
        self.assertIn("weight_stagnant", [r["code"] for r in res["reasons"]])

    def test_normal_gain_is_green(self):
        c = mk_child(self.c1, 18)
        self.weights(c, [(60, 8.0), (30, 8.4), (2, 8.8)])
        this_m = TODAY.replace(day=1)
        for mo in (this_m, (this_m - timedelta(days=1)).replace(day=1)):
            RationPickup.objects.create(child=c, month=mo, collected=True)
        self.assertEqual(risk.assess(c)["level"], "green")

    def test_weight_loss_reports_grams(self):
        c = mk_child(self.c1, 18)
        self.weights(c, [(30, 8.5), (2, 8.2)])
        r = [x for x in risk.assess(c)["reasons"] if x["code"] == "weight_loss"][0]
        self.assertEqual(r["params"]["grams"], 300)

    def test_four_day_absence_plus_missed_ration_is_yellow(self):
        c = mk_child(self.c1, 14)
        for d in range(1, 5):
            Attendance.objects.create(child=c, date=TODAY - timedelta(days=d), present=False)
        prev = (TODAY.replace(day=1) - timedelta(days=1)).replace(day=1)
        RationPickup.objects.create(child=c, month=prev, collected=False)
        res = risk.assess(c)
        self.assertEqual(res["level"], "yellow")
        self.assertEqual(res["action"], "deliver_ration")

    def test_danger_sign_forces_red_phc(self):
        c = mk_child(self.c1, 14)
        IllnessEvent.objects.create(child=c, date=TODAY, kind="breathing")
        res = risk.assess(c)
        self.assertEqual((res["level"], res["action"]), ("red", "refer_phc_now"))

    def test_diarrhoea_gives_ors_action(self):
        c = mk_child(self.c1, 14)
        self.weights(c, [(30, 8.0), (2, 8.0)])
        IllnessEvent.objects.create(child=c, date=TODAY - timedelta(days=2), kind="diarrhea")
        self.assertEqual(risk.assess(c)["action"], "ors_and_feed")

    def test_every_reason_has_code_and_params_for_client_translation(self):
        c = mk_child(self.c1, 10)
        Measurement.objects.create(child=c, date=TODAY - timedelta(days=2), muac_cm=11.0)
        for r in risk.assess(c)["reasons"]:
            self.assertIn("code", r)
            self.assertIsInstance(r["params"], dict)


class CaseLoopTests(Base):
    def test_case_opens_then_closes_on_recovery(self):
        c = mk_child(self.c1, 10)
        m = Measurement.objects.create(child=c, date=TODAY - timedelta(days=2), muac_cm=11.0, weight_kg=7.5)
        this_m = TODAY.replace(day=1)
        for mo in (this_m, (this_m - timedelta(days=1)).replace(day=1)):
            RationPickup.objects.create(child=c, month=mo, collected=True)  # ration is fine; only MUAC is the problem
        refresh_risk(c)
        self.assertEqual(c.cases.filter(closed_at__isnull=True).count(), 1)
        # a visit moves the case along
        self.api.post("/api/sync", {"ops": [{"op_id": "v1", "type": "visit", "child": c.id, "payload": {"outcome": "referred"}}]}, format="json")
        self.assertEqual(c.cases.get().stage, "referred")
        # a good MUAC reading later clears it
        m.muac_cm = 13.5; m.save()
        refresh_risk(c)
        case = c.cases.get()
        self.assertEqual(case.stage, "recovered")
        self.assertIsNotNone(case.closed_at)

    def test_escalation_ladder(self):
        c = mk_child(self.c1, 10)
        case = Case.objects.create(child=c)
        for days, lvl in ((3, 0), (14, 1), (21, 2), (30, 3)):
            case.last_action_at = timezone.now() - timedelta(days=days)
            self.assertEqual(case.escalation_level(), lvl, days)


class ApiTests(Base):
    def test_login_rejects_bad_password(self):
        r = APIClient().post("/api/auth/login", {"username": "aww", "password": "nope"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_requires_auth(self):
        self.assertEqual(APIClient().get("/api/bootstrap").status_code, 401)

    def test_aww_cannot_see_other_centre_children(self):
        mine = mk_child(self.c1, name="Mine")
        theirs = mk_child(self.c2, name="Theirs")
        ids = [c["id"] for c in self.api.get("/api/bootstrap").data["children"]]
        self.assertEqual(ids, [mine.id])
        self.assertEqual(self.api.get(f"/api/children/{theirs.id}").status_code, 404)
        r = self.api.post("/api/sync", {"ops": [{"op_id": "x", "type": "attendance", "child": theirs.id, "payload": {"present": True}}]}, format="json")
        self.assertEqual(r.data["results"][0]["status"], "error")

    def test_supervisor_scope_and_dashboard(self):
        mk_child(self.c1); mk_child(self.c2); mk_child(self.other)
        tok = APIClient().post("/api/auth/login", {"username": "sup", "password": "pw123456"}, format="json").data["token"]
        s = APIClient(); s.credentials(HTTP_AUTHORIZATION=f"Token {tok}")
        d = s.get("/api/dashboard").data
        self.assertEqual(d["totals"]["total"], 2)
        self.assertEqual(len(d["centers"]), 2)

    def test_sync_is_idempotent(self):
        c = mk_child(self.c1)
        op = {"op_id": "same-1", "type": "attendance", "child": c.id, "payload": {"date": TODAY.isoformat(), "present": False}}
        r1 = self.api.post("/api/sync", {"ops": [op]}, format="json").data["results"][0]["status"]
        r2 = self.api.post("/api/sync", {"ops": [op]}, format="json").data["results"][0]["status"]
        self.assertEqual((r1, r2), ("ok", "duplicate"))
        self.assertEqual(Attendance.objects.filter(child=c).count(), 1)

    def test_offline_created_child_then_ops_in_one_batch(self):
        ops = [
            {"op_id": "a", "type": "child_create", "child": "uuid-123", "payload": {"name": "नया", "dob": (TODAY - timedelta(days=300)).isoformat(), "sex": "F"}},
            {"op_id": "b", "type": "measurement", "child": "uuid-123", "payload": {"date": TODAY.isoformat(), "weight_kg": 7.1, "muac_cm": 11.0}},
        ]
        r = self.api.post("/api/sync", {"ops": ops}, format="json").data
        self.assertEqual([x["status"] for x in r["results"]], ["ok", "ok"])
        kid = r["children"][0]
        self.assertEqual(kid["uuid"], "uuid-123")
        self.assertEqual(kid["risk"]["level"], "red")

    def test_input_validation(self):
        c = mk_child(self.c1)
        bad = [
            {"op_id": "1", "type": "measurement", "child": c.id, "payload": {"weight_kg": 400}},
            {"op_id": "2", "type": "measurement", "child": c.id, "payload": {}},
            {"op_id": "3", "type": "illness", "child": c.id, "payload": {"kind": "bogus"}},
            {"op_id": "4", "type": "attendance", "child": c.id, "payload": {"date": "2099-01-01"}},
            {"op_id": "5", "type": "nope", "child": c.id, "payload": {}},
        ]
        r = self.api.post("/api/sync", {"ops": bad}, format="json").data["results"]
        self.assertTrue(all(x["status"] == "error" for x in r), r)

    def test_today_list_orders_red_first_and_drops_visited(self):
        y = mk_child(self.c1, name="Y"); rd = mk_child(self.c1, name="R")
        Measurement.objects.create(child=rd, date=TODAY - timedelta(days=1), muac_cm=11.0)
        Measurement.objects.create(child=y, date=TODAY - timedelta(days=1), muac_cm=12.0)
        refresh_risk(rd); refresh_risk(y)
        b = self.api.get("/api/bootstrap").data
        self.assertEqual(b["today_ids"], [rd.id, y.id])
        self.api.post("/api/sync", {"ops": [{"op_id": "v", "type": "visit", "child": rd.id, "payload": {"outcome": "counselled", "date": TODAY.isoformat()}}]}, format="json")
        self.assertEqual(self.api.get("/api/bootstrap").data["today_ids"], [y.id])

    def test_csv_import_matches_by_mother_id_and_creates_new(self):
        c = mk_child(self.c1, name="Pinki Kumari"); c.mother_id = "RCH1"; c.save()
        csv = (
            "child_name,mother_id,dob,sex,date,weight_kg,muac_cm\n"
            f"Pinky Kumari,RCH1,,F,{TODAY},8.1,12.2\n"
            f"Brand New,RCH9,{TODAY - timedelta(days=400)},M,{TODAY},9.0,13.9\n"
        )
        f = io.BytesIO(csv.encode()); f.name = "tracker.csv"
        r = self.api.post("/api/import/csv", {"file": f}, format="multipart").data
        self.assertEqual((r["children_matched"], r["children_created"], r["measurements"]), (1, 1, 2))
        self.assertEqual(Child.objects.filter(center=self.c1).count(), 2)
