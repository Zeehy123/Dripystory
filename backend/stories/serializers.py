from rest_framework import serializers
from .models import Story


class StorySerializer(serializers.ModelSerializer):
    excerpt = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = ['id', 'title', 'genre', 'synopsis', 'content', 'excerpt', 'status',
                  'cover', 'word_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'excerpt', 'word_count', 'created_at', 'updated_at']

    def get_excerpt(self, obj):
        text = obj.content.strip()
        return text[:160] + ('…' if len(text) > 160 else '')