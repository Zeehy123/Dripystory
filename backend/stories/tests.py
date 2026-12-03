from django.test import TestCase, override_settings
from . import ai


class MuseGenerationTests(TestCase):
    @override_settings(AI_PROVIDER='mock')
    def test_mock_refresh_returns_five_ideas_without_repeating_excluded_titles(self):
        excluded = [idea[0] for idea in ai.MOCK['premise'][:5]]

        ideas = ai.generate('premise', '', '', excluded)

        self.assertEqual(len(ideas), ai.IDEA_COUNT)
        self.assertEqual(len({idea['title'] for idea in ideas}), ai.IDEA_COUNT)
        self.assertFalse(set(excluded) & {idea['title'] for idea in ideas})
