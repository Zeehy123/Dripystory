from django.template.backends import django
from rest_framework.routers import DefaultRouter
from .views import StoryViewSet
from django.urls import path
from .views import StoryViewSet, MuseView

router = DefaultRouter()
router.register('stories', StoryViewSet, basename='story')

urlpatterns = router.urls + [path('muse/', MuseView.as_view())]