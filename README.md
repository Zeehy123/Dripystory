# ✒️ DripyStory

> A midnight writing room for storytellers, with an AI muse for when the page goes blank.

**[🔗 Live demo](https://dripystory-y2zc.onrender.com/))** · *The first load may take up to a minute while the free server wakes up.*

![DripyStory shelf]<img width="1285" height="605" alt="image" src="https://github.com/user-attachments/assets/729c6532-8b81-42f9-8d03-a451a2caab0b" />


## Why I built it

Most writing tools feel like office software. DripyStory is built to feel like a place you *want* to write in: a dark, distraction-free desk, story covers that glow on your shelf, and an AI muse that offers ideas without ever writing the story for you.

## Features

- **Your private shelf**: every story is a glowing 3D-style book cover with a genre tag, draft/published ribbon, and word count.
- **Writing room**: a manuscript-style editor with autosave, live word count, read-time estimate, and a distraction-free **focus mode**.
- **Daily word goal ring**: set a target and watch the ring fill as you write. AI-inserted text doesn't count, so it only rewards your own words.
- **The Muse (AI)**: four spells: *Spark an idea*, *Characters*, *Plot twist*, and *Continue…*. Ideas arrive as cards you can insert into the story with one click.
- **Accounts and privacy**: JWT authentication with silent token refresh. Every story is scoped to its owner, so other users get a 404.
- **Responsive** layout for desktop and mobile.

## Screenshots

| Login | Writing room | The Muse |
|---|---|---|
|<img width="1206" height="528" alt="image" src="https://github.com/user-attachments/assets/3ce10820-ab5f-45de-885a-0d455b4bce0f" />

 | <img width="1162" height="536" alt="image" src="https://github.com/user-attachments/assets/193f6392-8e5a-431d-b777-3b7247d1117e" />

 | <img width="424" height="314" alt="image" src="https://github.com/user-attachments/assets/da0c5ba1-3de2-473f-b72e-5b2bad442417" />
 |

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, React Router, custom CSS (no UI framework) |
| Backend | Django, Django REST Framework, SimpleJWT |
| Database | SQLite (local), PostgreSQL on Neon (production) |
| AI | Swappable provider:  Google Gemini, or Anthropic Claude |
| Hosting | Render (API and static site) |

## Architecture highlights

- **Provider-swappable AI layer**: one env var (`AI_PROVIDER`) switches between a mock provider for offline development, Gemini's free tier, and Claude. No code changes needed.
- **Server-side AI calls only**: API keys never reach the browser.
- **Per-user throttling** on the AI endpoint (30 requests/hour) protects the shared quota.
- **Debounced autosave** with save-on-leave and an unsaved-changes warning.
- **Token-refresh client**: expired access tokens are renewed transparently and the failed request is retried.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Create an account |
| POST | `/api/auth/login/` | Get access and refresh tokens |
| POST | `/api/auth/refresh/` | Refresh the access token |
| GET | `/api/auth/me/` | Current user |
| GET, POST | `/api/stories/` | List (`?status=draft`) or create |
| GET, PATCH, DELETE | `/api/stories/<id>/` | Read, autosave, delete |
| POST | `/api/muse/` | Get 3 AI ideas (`premise`, `characters`, `twist`, `continue`) |

## Run it locally

**Prerequisites:** Python 3.10+, Node 18+

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### Backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then edit it
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. With `AI_PROVIDER=mock` the Muse works without any API key.

## Environment variables

**Backend (`backend/.env`)**

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Django secret (required in production) |
| `DEBUG` | `True` locally, `False` in production |
| `ALLOWED_HOSTS` | Comma-separated hostnames |
| `DATABASE_URL` | Postgres URL (omit locally to use SQLite) |
| `CORS_ALLOWED_ORIGINS` | Frontend origin(s), no trailing slash |
| `CSRF_TRUSTED_ORIGINS` | `https://` backend origin |
| `AI_PROVIDER` |  `gemini` or `claude` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | For the Gemini provider |
| `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` | For the Claude provider |

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base, e.g. `http://127.0.0.1:8000/api` |

## Project structure

```
backend/
  config/        Django settings and root URLs
  accounts/      Registration, JWT auth, current user
  stories/       Story model, CRUD API, AI "muse" module
frontend/
  src/
    pages/       AuthPage, Shelf, Editor
    components/  GoalRing, MusePanel
    api.js       API client with token refresh
    auth.jsx     Auth context
```

## Deployment

- **API:** Render web service (root `backend`), build `pip install -r requirements.txt && python manage.py collectstatic --no-input && python manage.py migrate`, start `gunicorn config.wsgi`.
- **Database:** Neon Postgres via `DATABASE_URL`.
- **Frontend:** Render static site (root `frontend`, build `npm install && npm run build`, publish `dist`) with a `/* → /index.html` rewrite.

## Known limitations

- Free hosting sleeps after inactivity, so the first request can be slow.
- The daily word goal is stored in the browser, not the database.
- The AI quota is shared by all visitors on the free tier.

## Roadmap

- [ ] Word-goal streaks stored server-side
- [ ] Export stories to PDF/EPUB
- [ ] Public reading pages for published stories
- [ ] Chapters and story outlines
- [ ] Dark/light theme toggle

## Author

Built by **Zainab Yusuf**. Feedback and ideas are welcome via issues.

## License

MIT
