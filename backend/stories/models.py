from django.db import models

# Create your models here.
from django.conf import settings
from django.db import models


class Story(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        PUBLISHED = 'published', 'Published'

    class Cover(models.TextChoices):
        SUNSET = 'sunset', 'Sunset'
        OCEAN = 'ocean', 'Ocean'
        FOREST = 'forest', 'Forest'
        NEBULA = 'nebula', 'Nebula'
        ROSE = 'rose', 'Rose'
        GOLD = 'gold', 'Gold'

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='stories')
    title = models.CharField(max_length=200, default='Untitled story')
    genre = models.CharField(max_length=50, blank=True)
    synopsis = models.CharField(max_length=500, blank=True)
    content = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    cover = models.CharField(max_length=10, choices=Cover.choices, default=Cover.NEBULA)
    word_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def save(self, *args, **kwargs):
        self.word_count = len(self.content.split())
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({self.owner})'