"""Create demo data that mirrors the PoshanSetu deck (Pinki / Rahul / Aarav)."""
import random
from datetime import date, timedelta

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone

from core.models import (
    Attendance, Center, Child, HouseholdEvent, IllnessEvent, Measurement, RationPickup, WorkerProfile,
)
from core.services import refresh_risk

GIRLS = ["सीमा", "अनीता", "काजल", "पूजा", "रिया", "गुड़िया", "मुस्कान", "नेहा", "सोनम", "प्रिया", "तनु", "आरती", "लक्ष्मी", "राधा", "कविता"]
BOYS = ["मोहन", "सोहन", "विकास", "अमन", "दीपक", "रोहित", "गोलू", "कृष", "अर्जुन", "सचिन", "आयुष", "रवि", "यश"]
MOTHERS = ["सुनीता", "रेखा", "गीता", "मीना", "कमला", "शांति", "सरोज", "ममता", "संगीता", "ऊषा"]


def expected_weight(age_m):
    return 3.4 + 0.6 * min(age_m, 12) + 0.17 * max(age_m - 12, 0)


class Command(BaseCommand):
    help = "Seed demo centres, users and children"

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="delete existing demo data first")

    def handle(self, *args, **opts):
        today = date.today()
        rnd = random.Random(7)
        if opts["reset"]:
            Child.objects.all().delete()
            Center.objects.all().delete()
            User.objects.filter(username__in=["aww1", "aww2", "supervisor1", "cdpo1"]).delete()

        sup = User.objects.create_user("supervisor1", password="demo1234", first_name="Sunita", last_name="Verma")
        cdpo = User.objects.create_user("cdpo1", password="demo1234", first_name="R.", last_name="Sharma")
        c1 = Center.objects.create(name="आंगनवाड़ी केंद्र 1", village="रामपुर", block="सदर", district="बाराबंकी", state="उत्तर प्रदेश", lat=26.93, lng=81.19, supervisor=sup)
        c2 = Center.objects.create(name="आंगनवाड़ी केंद्र 2", village="सिरौली", block="सदर", district="बाराबंकी", state="उत्तर प्रदेश", lat=26.88, lng=81.25, supervisor=sup)
        c3 = Center.objects.create(name="आंगनवाड़ी केंद्र 3", village="महमूदपुर", block="सदर", district="बाराबंकी", state="उत्तर प्रदेश", lat=26.97, lng=81.12, supervisor=sup)

        aww1 = User.objects.create_user("aww1", password="demo1234", first_name="Kamla", last_name="Devi")
        aww2 = User.objects.create_user("aww2", password="demo1234", first_name="Radha", last_name="Singh")
        WorkerProfile.objects.create(user=aww1, role="aww", center=c1, language="hi", district="बाराबंकी")
        WorkerProfile.objects.create(user=aww2, role="aww", center=c2, language="hi", district="बाराबंकी")
        WorkerProfile.objects.create(user=sup, role="supervisor", language="hi", district="बाराबंकी")
        WorkerProfile.objects.create(user=cdpo, role="cdpo", language="en", district="बाराबंकी")

        def make_child(center, name, age_m, sex, **kw):
            dob = today - timedelta(days=int(age_m * 30.4) + rnd.randint(0, 20))
            c = Child.objects.create(
                center=center, name=name, sex=sex, dob=dob,
                mother_name=rnd.choice(MOTHERS), mother_id=f"RCH{rnd.randint(10**9, 10**10 - 1)}",
                guardian_phone=f"9{rnd.randint(10**8, 10**9 - 1)}",
                birth_weight_kg=kw.get("bw", round(rnd.uniform(2.6, 3.3), 1)),
                created_at=timezone.now() - timedelta(days=120),
            )
            return c

        def fill_history(c, flat=False, muac=None, absent_tail=0, thr=True, att_rate=0.88):
            age = c.age_months(today)
            offs = [91, 61, 31, 2]
            base = expected_weight(age - 3) * rnd.uniform(0.95, 1.05)
            w = base
            for off in offs:
                if not flat:
                    w += rnd.uniform(0.25, 0.5) if age < 24 else rnd.uniform(0.1, 0.25)
                Measurement.objects.create(
                    child=c, date=today - timedelta(days=off), weight_kg=round(w, 1),
                    height_cm=round(50 + 2.2 * min(age, 12) + 0.7 * max(age - 12, 0), 1) if off == 2 else None,
                    muac_cm=muac if (muac and off == 2) else (round(rnd.uniform(13.2, 15.0), 1) if off == 2 and age >= 6 else None),
                )
            for d in range(1, 22):
                day = today - timedelta(days=d)
                if day.weekday() == 6:
                    continue
                present = rnd.random() < att_rate
                if d <= absent_tail:
                    present = False
                Attendance.objects.create(child=c, date=day, present=present)
            this_m = today.replace(day=1)
            prev_m = (this_m - timedelta(days=1)).replace(day=1)
            RationPickup.objects.create(child=c, month=prev_m, collected=thr, collected_on=prev_m + timedelta(days=4) if thr else None)
            RationPickup.objects.create(child=c, month=this_m, collected=thr, collected_on=this_m + timedelta(days=2) if thr else None)

        # --- The three children from the deck -------------------------------
        pinki = make_child(c1, "पिंकी", 18, "F")
        fill_history(pinki, flat=True, att_rate=0.95)
        IllnessEvent.objects.create(child=pinki, date=today - timedelta(days=3), kind="diarrhea")

        rahul = make_child(c1, "राहुल", 10, "M")
        fill_history(rahul, flat=True, muac=11.2, absent_tail=5, thr=False)

        aarav = make_child(c1, "आरव", 24, "M")
        fill_history(aarav, att_rate=0.9)
        RationPickup.objects.filter(child=aarav).update(collected=False, collected_on=None)

        # --- Rest of centre 1: mostly healthy --------------------------------
        names = [(n, "F") for n in GIRLS[:11]] + [(n, "M") for n in BOYS[:9]]
        rnd.shuffle(names)
        for n, sex in names:
            c = make_child(c1, n, rnd.randint(7, 56), sex)
            fill_history(c, att_rate=rnd.choice([0.85, 0.9, 0.95]))
        # one more sliding child, to show a longer list
        kajal = make_child(c1, "काजल (छोटी)", 14, "F")
        fill_history(kajal, flat=True, absent_tail=2)
        HouseholdEvent.objects.create(child=kajal, date=today - timedelta(days=20), kind="migration")

        # --- Other centres: aggregate numbers for the supervisor dashboard ---
        for center, bad in ((c2, 6), (c3, 3)):
            pool = [(n, "F") for n in GIRLS] + [(n, "M") for n in BOYS]
            rnd.shuffle(pool)
            for i, (n, sex) in enumerate(pool[:24]):
                c = make_child(center, n, rnd.randint(7, 56), sex)
                if i < bad:
                    fill_history(c, flat=True, muac=rnd.choice([11.3, 12.0, 12.2]) if i % 2 == 0 else None,
                                 absent_tail=rnd.choice([0, 4, 6]), thr=rnd.random() < 0.5)
                else:
                    fill_history(c)

        for c in Child.objects.all():
            refresh_risk(c, today)

        # Age one case so the escalation view has something to show.
        from core.models import Case
        old = Case.objects.filter(child__center=c2, closed_at__isnull=True).first()
        if old:
            Case.objects.filter(pk=old.pk).update(last_action_at=timezone.now() - timedelta(days=16), opened_at=timezone.now() - timedelta(days=16))

        counts = {lvl: Child.objects.filter(risk_level=lvl).count() for lvl in ("red", "yellow", "green")}
        self.stdout.write(self.style.SUCCESS(f"Seeded {Child.objects.count()} children {counts}"))
        self.stdout.write("Logins (password demo1234): aww1 · aww2 · supervisor1 · cdpo1")
