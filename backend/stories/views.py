import logging
from rest_framework import viewsets
from .models import Story
from .serializers import StorySerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from . import ai

logger = logging.getLogger(__name__)


class MuseView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'muse'

    def post(self, request):
        mode = request.data.get('mode')
        if mode not in ai.MODES:
            return Response({'detail': 'Invalid mode.'}, status=400)
        exclude_titles = request.data.get('exclude_titles', [])
        if not isinstance(exclude_titles, list):
            exclude_titles = []
        exclude_titles = [
            title[:200] for title in exclude_titles if isinstance(title, str)
        ][:100]
        try:
            ideas = ai.generate(
                mode,
                str(request.data.get('genre', ''))[:50],
                str(request.data.get('context', '')),
                exclude_titles,
            )
        except ai.AIConfigurationError as exc:
            logger.error('Muse configuration error (mode=%s): %s', mode, exc)
            return Response({'detail': str(exc)}, status=503)
        except Exception:
            logger.exception('Muse idea generation failed (mode=%s)', mode)
            return Response({'detail': 'The muse is resting. Try again in a moment.'}, status=502)
        return Response({'mode': mode, 'ideas': ideas})
class StoryViewSet(viewsets.ModelViewSet):
    serializer_class = StorySerializer

    def get_queryset(self):
        qs = Story.objects.filter(owner=self.request.user)
        status = self.request.query_params.get('status')
        if status:
            qs = qs.filter(status=status)
        return qs

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)