from django.urls import path

from . import views

urlpatterns = [
    path("auth/login", views.login),
    path("auth/logout", views.logout),
    path("me", views.me),
    path("bootstrap", views.bootstrap),
    path("sync", views.sync),
    path("children", views.children_list),
    path("children/<int:pk>", views.child_view),
    path("dashboard", views.dashboard),
    path("import/csv", views.import_csv),
]
