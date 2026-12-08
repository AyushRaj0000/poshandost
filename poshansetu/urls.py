from django.conf import settings
from django.contrib import admin
from django.http import HttpResponse
from django.urls import include, path
from django.views.generic import TemplateView
from django.contrib.staticfiles import finders


def service_worker(request):
    """Serve the service worker from the site root so its scope covers the whole app."""
    path_ = finders.find("app/sw.js")
    with open(path_, "rb") as fh:
        resp = HttpResponse(fh.read(), content_type="application/javascript")
    resp["Service-Worker-Allowed"] = "/"
    resp["Cache-Control"] = "no-cache"
    return resp


def manifest(request):
    path_ = finders.find("app/manifest.webmanifest")
    with open(path_, "rb") as fh:
        return HttpResponse(fh.read(), content_type="application/manifest+json")


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("core.urls")),
    path("sw.js", service_worker),
    path("manifest.webmanifest", manifest),
    path("", TemplateView.as_view(template_name="index.html", extra_context={"demo": settings.DEBUG}), name="app"),
]
