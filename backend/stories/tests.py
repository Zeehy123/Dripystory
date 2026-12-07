from django.test import TestCase, override_settings
from . import ai


class MuseGenerationTests(TestCase):
    def test_prompt_requires_ideas_to_follow_story_continuity(self):
        context = 'Mara, a lighthouse keeper, finds a message inside the lantern.'

        prompt = ai.build_prompt('twist', 'mystery', context)

        self.assertIn(context, prompt)
        self.assertIn('Ground every idea in specific details', prompt)
        self.assertIn('Do not switch to an unrelated story', prompt)

    @override_settings(AI_PROVIDER='gemini', GEMINI_API_KEY='')
    def test_gemini_requires_api_key(self):
        with self.assertRaises(ai.AIConfigurationError):
            ai.generate('premise', '', '')

    @override_settings(AI_PROVIDER='mock')
    def test_mock_refresh_returns_five_ideas_without_repeating_excluded_titles(self):
        excluded = [idea[0] for idea in ai.MOCK['premise'][:5]]

        ideas = ai.generate('premise', '', '', excluded)

        self.assertEqual(len(ideas), ai.IDEA_COUNT)
        self.assertEqual(len({idea['title'] for idea in ideas}), ai.IDEA_COUNT)
        self.assertFalse(set(excluded) & {idea['title'] for idea in ideas})
