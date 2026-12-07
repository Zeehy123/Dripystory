import json
import random
from django.conf import settings

IDEA_COUNT = 5


class AIConfigurationError(Exception):
    pass


MODES = {
    'premise': (
        f'Give {IDEA_COUNT} possible plot directions that grow from the existing story. '
        'If no story has been written yet, give original story premises.'
    ),
    'characters': (
        f'Give {IDEA_COUNT} memorable characters (name, defining trait, a secret) '
        'who could naturally enter the existing story and affect its current plot.'
    ),
    'twist': f'Give {IDEA_COUNT} surprising plot twists that fit the story so far',
    'continue': (
        f'Write {IDEA_COUNT} different 2-3 sentence continuations starting directly '
        'from the story’s final moment. Preserve its point of view, tense, and voice.'
    ),
}

MOCK = {
    'premise': [
        ('The Last Lighthouse Keeper', 'A keeper discovers the light has been guiding something other than ships.'),
        ('Market of Borrowed Memories', 'A street vendor sells memories, and one customer wants their own back.'),
        ('The Wedding That Never Ended', 'A village is trapped in the same celebration, and only one guest remembers.'),
        ('Letters From Tomorrow', 'A girl receives mail postmarked one day ahead, and it is getting darker.'),
        ('The Cartographer of Lost Roads', 'A mapmaker draws a road that vanished years ago, and someone arrives at her door by it.'),
        ('A City Beneath the Orchard', 'A farmer finds warm air rising from a well and hears a second city waking below.'),
        ('The Borrowed Shadow', 'A stage magician rents out his shadow, then sees it perform in a show he never joined.'),
        ('The Museum of Unlived Lives', 'A curator finds an exhibit showing the lives visitors might have had, including her own tomorrow.'),
        ('The Clockmaker’s Tide', 'Every clock in a coastal town stops at the exact moment the sea begins to retreat.'),
        ('The House That Forgets', 'A family returns from holiday to find their home has forgotten where every room belongs.'),
        ('The Orchard at the End of Winter', 'A single tree blooms in the snow, bearing fruit with names carved into the skin.'),
        ('The Train With No Stations', 'A night train picks up a passenger who insists the journey ended a hundred years ago.'),
    ],
    'characters': [
        ('Ada Okoro', 'Fearless archivist who hides that she cannot read the oldest scripts.'),
        ('Brother Silas', 'A gentle monk with a past as a notorious forger.'),
        ('Tunde the Tailor', 'Stitches secrets into hems; knows everyone, trusts no one.'),
        ('Marisol Vane', 'A retired detective who still sets a place for her missing partner.'),
        ('Nia Bell', 'A patient locksmith who can open any door but refuses to enter her childhood home.'),
        ('Ivo Renn', 'A celebrated chef whose recipes predict the next day’s weather.'),
        ('Saffron Vale', 'A cheerful undertaker who secretly writes letters for the people nobody came to mourn.'),
        ('Captain Jo Mbeki', 'A starship pilot who navigates by songs she claims to have heard in dreams.'),
        ('Elias Finch', 'A shy librarian who remembers every book, including the ones that have not been written yet.'),
        ('Mina Sol', 'A street photographer who captures a stranger standing just behind everyone she loves.'),
        ('Rafiq Dyer', 'A watch repairer who can slow a clock but has never managed to be on time himself.'),
        ('June Armitage', 'A village doctor who treats people for ailments they will not develop until next week.'),
    ],
    'twist': [
        ('The narrator lied', 'Everything we were told came from the one person who benefits.'),
        ('The ally is the culprit', 'The mentor has been steering the hero toward the crime all along.'),
        ('It was already over', 'The hero succeeded chapters ago; the story is the aftermath.'),
        ('The map is a mirror', 'The place they search for is the one they started in.'),
        ('The warning is an invitation', 'The threatening messages were written by the person the hero is trying to rescue.'),
        ('The cure is the cause', 'The medicine keeping the town safe is also slowly erasing its memories.'),
        ('The rival is protecting them', 'Every apparent act of sabotage has kept the hero away from a real danger.'),
        ('The missing years were shared', 'Everyone in the town lost the same year, but each remembers a different version of it.'),
        ('The treasure is still working', 'The fabled machine has been operating quietly beneath the city this whole time.'),
        ('The victim chose the suspect', 'The clues were planted by the missing person to lead the hero to a hidden ally.'),
        ('The prophecy describes the past', 'The hero has been mistaken for a future savior in a story that already happened.'),
        ('The locked room has an audience', 'The crime scene is a stage, and the witnesses are part of the performance.'),
    ],
    'continue': [
        ('A quiet turn', 'She set the letter down and, for the first time, noticed the handwriting was her own.'),
        ('A knock at the door', 'Three slow knocks. Nobody in the house moved. The knocking came from inside the wall.'),
        ('A confession', '"I never meant for you to find out," he said, and the lamp flickered as if it agreed.'),
        ('A sudden storm', 'Rain hit the windows like thrown gravel, and the power died with a sigh.'),
        ('The unexpected guest', 'The elevator opened on an empty floor. Then someone inside it whispered her name.'),
        ('A familiar stranger', 'Across the crowded platform, a woman raised his old pocket watch and mouthed, "You left this with me."'),
        ('The wrong answer', 'The machine blinked green. Behind the glass, every portrait turned to face them.'),
        ('An impossible sound', 'From the sealed room came the soft scrape of a chair, followed by a voice asking for tea.'),
        ('The small discovery', 'Under the loose tile lay a fresh flower, its petals still warm from someone’s hand.'),
        ('A change of plan', 'He folded the map along a crease that had not been there before, and the coastline disappeared.'),
        ('The final passenger', 'The conductor checked the list twice. The last name was his, written in his own handwriting.'),
        ('A light in the distance', 'One window glowed on the far shore, though the island had been empty for decades.'),
    ],
}


def build_prompt(mode, genre, context, exclude_titles=()):
    exclusions = ''
    if exclude_titles:
        exclusions = (
            'Do not repeat these previously shown idea titles: '
            f'{json.dumps(list(exclude_titles))}.\n'
        )
    story_context = context[-6000:].strip()
    return (
        'You are a continuity-aware creative writing partner. Use the story context '
        'as the source of truth. Ground every idea in specific details from the '
        'characters, setting, relationships, conflict, or events already present. '
        'Do not switch to an unrelated story, genre, or cast, and do not contradict '
        'established details. New elements must grow naturally from what is on the page.\n'
        f'Task: {MODES[mode]}\n'
        f'Genre: {genre or "follow the story’s established genre"}.\n'
        f"{exclusions}"
        f"Story so far (may be empty):\n{story_context}\n\n"
        f'Reply with ONLY a JSON array of {IDEA_COUNT} objects, each '
        '{"title": "...", "body": "..."}. No markdown.'
    )


def parse(text):
    text = text.strip().removeprefix('```json').removeprefix('```').removesuffix('```').strip()
    try:
        data = json.loads(text)
        return [{'title': str(i.get('title', '')), 'body': str(i.get('body', ''))} for i in data][:IDEA_COUNT]
    except Exception:
        return [{'title': 'Idea', 'body': text}]


def _gemini(prompt):
    if not settings.GEMINI_API_KEY:
        raise AIConfigurationError(
            'Gemini API key is missing. Set GEMINI_API_KEY in backend/.env and restart the backend.'
        )
    from google import genai
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return client.models.generate_content(model=settings.GEMINI_MODEL, contents=prompt).text


def _claude(prompt):
    import anthropic
    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    msg = client.messages.create(
        model=settings.CLAUDE_MODEL, max_tokens=900,
        messages=[{'role': 'user', 'content': prompt}],
    )
    return msg.content[0].text


def generate(mode, genre, context, exclude_titles=()):
    if settings.AI_PROVIDER == 'mock':
        excluded = {title.casefold() for title in exclude_titles}
        available = [idea for idea in MOCK[mode] if idea[0].casefold() not in excluded]
        picks = random.sample(available, min(IDEA_COUNT, len(available)))
        if len(picks) < IDEA_COUNT:
            selected = {title.casefold() for title, _ in picks}
            previously_shown = [
                idea for idea in MOCK[mode] if idea[0].casefold() not in selected
            ]
            picks.extend(
                random.sample(
                    previously_shown,
                    min(IDEA_COUNT - len(picks), len(previously_shown)),
                )
            )
        return [{'title': t, 'body': b} for t, b in picks]
    prompt = build_prompt(mode, genre, context, exclude_titles)
    text = _gemini(prompt) if settings.AI_PROVIDER == 'gemini' else _claude(prompt)
    return parse(text)