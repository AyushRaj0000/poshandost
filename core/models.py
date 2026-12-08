from datetime import date

from django.conf import settings
from django.db import models
from django.db.models import Q
from django.utils import timezone


class Center(models.Model):
    """An Anganwadi centre."""

    name = models.CharField(max_length=120)
    village = models.CharField(max_length=120, blank=True)
    block = models.CharField(max_length=120, blank=True)
    district = models.CharField(max_length=120, blank=True)
    state = models.CharField(max_length=120, blank=True)
    lat = models.FloatField(null=True, blank=True)
    lng = models.FloatField(null=True, blank=True)
    supervisor = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="supervised_centers"
    )

    def __str__(self):
        return f"{self.name} ({self.village})"


class WorkerProfile(models.Model):
    AWW, SUPERVISOR, CDPO = "aww", "supervisor", "cdpo"
    ROLES = [(AWW, "Anganwadi Worker"), (SUPERVISOR, "Supervisor"), (CDPO, "CDPO / District")]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=12, choices=ROLES, default=AWW)
    center = models.ForeignKey(Center, null=True, blank=True, on_delete=models.SET_NULL, related_name="workers")
    district = models.CharField(max_length=120, blank=True)
    language = models.CharField(max_length=5, default="hi")
    phone = models.CharField(max_length=20, blank=True)

    def __str__(self):
        return f"{self.user.get_username()} · {self.role}"


class Child(models.Model):
    MALE, FEMALE = "M", "F"
    center = models.ForeignKey(Center, on_delete=models.CASCADE, related_name="children")
    name = models.CharField(max_length=120)
    sex = models.CharField(max_length=1, choices=[(MALE, "Male"), (FEMALE, "Female")], default=FEMALE)
    dob = models.DateField()
    mother_name = models.CharField(max_length=120, blank=True)
    mother_id = models.CharField(max_length=40, blank=True, db_index=True)
    guardian_phone = models.CharField(max_length=20, blank=True)
    birth_weight_kg = models.FloatField(null=True, blank=True)
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    client_uuid = models.CharField(max_length=40, null=True, blank=True, unique=True)

    # Cached output of the risk engine (refreshed after every write).
    risk_level = models.CharField(max_length=6, default="green", db_index=True)
    risk_score = models.IntegerField(default=0)
    risk_reasons = models.JSONField(default=list, blank=True)
    risk_action = models.CharField(max_length=40, default="routine")
    risk_updated = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["name"]

    def age_months(self, today=None):
        today = today or date.today()
        months = (today.year - self.dob.year) * 12 + (today.month - self.dob.month)
        if today.day < self.dob.day:
            months -= 1
        return max(months, 0)

    def __str__(self):
        return self.name


class Measurement(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="measurements")
    date = models.DateField()
    weight_kg = models.FloatField(null=True, blank=True)
    height_cm = models.FloatField(null=True, blank=True)
    muac_cm = models.FloatField(null=True, blank=True)
    # Weight-for-height z-score. Supplied by the import file or an on-device WHO
    # LMS lookup; the engine uses it when present.
    wfh_z = models.FloatField(null=True, blank=True)
    source = models.CharField(max_length=20, default="app")
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        ordering = ["-date", "-id"]


class Attendance(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="attendance")
    date = models.DateField()
    present = models.BooleanField(default=True)

    class Meta:
        unique_together = [("child", "date")]
        ordering = ["-date"]


class RationPickup(models.Model):
    """Take-home ration (THR) for one calendar month."""

    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="rations")
    month = models.DateField(help_text="First day of the month")
    collected = models.BooleanField(default=False)
    collected_on = models.DateField(null=True, blank=True)

    class Meta:
        unique_together = [("child", "month")]
        ordering = ["-month"]


class IllnessEvent(models.Model):
    DIARRHEA, FEVER, VOMITING, BREATHING, DANGER = "diarrhea", "fever", "vomiting", "breathing", "danger"
    KINDS = [(k, k) for k in (DIARRHEA, FEVER, VOMITING, BREATHING, DANGER)]
    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="illnesses")
    date = models.DateField()
    kind = models.CharField(max_length=12, choices=KINDS)
    note = models.CharField(max_length=240, blank=True)

    class Meta:
        ordering = ["-date"]


class HouseholdEvent(models.Model):
    KINDS = [(k, k) for k in ("migration", "pregnancy", "debt", "water", "other")]
    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="household_events")
    date = models.DateField()
    kind = models.CharField(max_length=12, choices=KINDS)
    note = models.CharField(max_length=240, blank=True)

    class Meta:
        ordering = ["-date"]


class HomeVisit(models.Model):
    COUNSELLED, REFERRED, RECOVERED, NOT_FOUND = "counselled", "referred", "recovered", "not_found"
    OUTCOMES = [(o, o) for o in (COUNSELLED, REFERRED, RECOVERED, NOT_FOUND)]

    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="visits")
    worker = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    date = models.DateField()
    illness_present = models.BooleanField(default=False)  # Q1
    feeding_ok = models.BooleanField(default=True)  # Q2
    hygiene_ok = models.BooleanField(default=True)  # Q3
    outcome = models.CharField(max_length=12, choices=OUTCOMES, default=COUNSELLED)
    note = models.TextField(blank=True)

    class Meta:
        ordering = ["-date", "-id"]


class Case(models.Model):
    """Closed-loop tracking: Flagged -> Visited -> Referred -> Recovered."""

    FLAGGED, VISITED, REFERRED, RECOVERED = "flagged", "visited", "referred", "recovered"
    STAGES = [(s, s) for s in (FLAGGED, VISITED, REFERRED, RECOVERED)]
    ESCALATION = ["aww", "asha", "supervisor", "cdpo"]

    child = models.ForeignKey(Child, on_delete=models.CASCADE, related_name="cases")
    stage = models.CharField(max_length=10, choices=STAGES, default=FLAGGED)
    risk_level = models.CharField(max_length=6, default="yellow")
    opened_at = models.DateTimeField(default=timezone.now)
    last_action_at = models.DateTimeField(default=timezone.now)
    closed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-opened_at"]
        constraints = [
            models.UniqueConstraint(fields=["child"], condition=Q(closed_at__isnull=True), name="one_open_case_per_child")
        ]

    def idle_days(self, now=None):
        now = now or timezone.now()
        return (now - self.last_action_at).days

    def escalation_level(self, now=None):
        """0 = AWW, 1 = ASHA (day 14), 2 = Supervisor (day 21), 3 = CDPO (day 28)."""
        if self.closed_at:
            return 0
        d = self.idle_days(now)
        if d >= 28:
            return 3
        if d >= 21:
            return 2
        if d >= 14:
            return 1
        return 0


class SyncOp(models.Model):
    """Idempotency log so a flaky 2G retry never double-writes."""

    op_id = models.CharField(max_length=60, unique=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    kind = models.CharField(max_length=20)
    created_at = models.DateTimeField(default=timezone.now)
