from django.contrib import admin
from .models import Story

@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ('title', 'owner', 'status', 'word_count', 'updated_at')
    list_filter = ('status', 'cover')