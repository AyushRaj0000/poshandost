from django.contrib import admin

from . import models


@admin.register(models.Center)
class CenterAdmin(admin.ModelAdmin):
    list_display = ("name", "village", "block", "district", "supervisor")
    search_fields = ("name", "village", "district")


@admin.register(models.WorkerProfile)
class WorkerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "center", "district", "language")
    list_filter = ("role",)


@admin.register(models.Child)
class ChildAdmin(admin.ModelAdmin):
    list_display = ("name", "center", "dob", "risk_level", "risk_score")
    list_filter = ("risk_level", "center")
    search_fields = ("name", "mother_name", "mother_id")


@admin.register(models.Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ("child", "stage", "risk_level", "opened_at", "last_action_at", "closed_at")
    list_filter = ("stage", "risk_level")


for m in (models.Measurement, models.Attendance, models.RationPickup, models.IllnessEvent, models.HouseholdEvent, models.HomeVisit):
    admin.site.register(m)
