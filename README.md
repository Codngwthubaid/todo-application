# PrepDeck

A local-first interview prep workspace for the **Data & BI Consultant** loop at **IRT Digital Analytics Solutions (The Icon Group)**. The full question bank from `task.txt` is broken into a checkable syllabus, with notes, a seven-day plan and an AI interview coach powered by OpenAI's open-weight `openai/gpt-oss-20b` model on Groq.

## What is inside

- **20 sections / 376 topics** covering every question and practice area in the brief — SQL, Power BI and DAX, data engineering, Python, Azure/Fabric, AI/ML, aptitude, verbal, HR, practical SQL, SQL and Power BI scenarios, data modelling, ADF, Databricks/PySpark, dbt/Airflow, Qlik/Fabric, projects and managerial rounds.
- **Checklist with progress tracking** per section, per round and overall, plus a daily activity streak.
- **Per-topic notes** for written answers, mnemonics and project stories.
- **Custom topics** for any question you encounter outside the brief.
- **Global search** with highlighted matches across topics, difficulty labels, tags and section descriptions.
- **Study plan** with the recommended time allocation, a 7-day sprint, readiness snapshot and project architecture.
- **AI Coach** with four modes: explain a topic, quiz, mock interview and open coaching. It includes Markdown/code rendering, cancellation, retry and friendly API error states.
- **Local persistence** for progress, notes, custom topics, plan checks and theme.
- **Deep links** such as `#/section/dax-practical`, `#/plan` and `#/guide`.
- Responsive dark/light UI with keyboard support and focus management for overlays.

## Stack

- React 19 + TypeScript
- Vite 8
- `lucide-react` icons
- `react-markdown` + `remark-gfm` for coach answers
- Groq's OpenAI-compatible Chat Completions API

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually <http://localhost:5173>.

Production build:

```bash
npm run build
npm run preview
```

Lint:

```bash
npm run lint
```

## AI coach setup

The coach needs a Groq API key. The app works fully without one; only the AI panel is disabled.

### Option A — save a key in the browser (recommended)

1. Create a key at <https://console.groq.com/keys>.
2. Open PrepDeck, click **Settings**, then paste the key under **AI coach access**.
3. The key is saved in `localStorage` under `prepdeck.groq-key.v1` and takes precedence over any `.env` key.

### Option B — use a Vite environment variable

```bash
cp .env.example .env
```

Set the value in `.env`:

```dotenv
VITE_GROQ_API_KEY=gsk_your_key_here
```

Restart the dev server after changing `.env`.

### Model and provider

The integration follows the reference project in `kand-cb`:

- Model: `openai/gpt-oss-20b`
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Configuration: `src/config.ts`
- API/error handling: `src/services/ai.ts`
- Coach prompts: `src/services/prompts.ts`

## Persistence

There is no backend. Everything is stored in the current browser.

| Key | Contents |
| --- | --- |
| `prepdeck.state.v1` | Completed topics, notes, custom topics, plan checks and daily activity |
| `prepdeck.groq-key.v1` | Optional browser AI key override |
| `prepdeck.theme.v1` | Dark or light preference |

Settings → **Reset all progress** clears completed topics, notes, plan checks and the streak. Custom topics are kept.

## Security notes

- A key stored in `localStorage` is readable by anyone with access to this browser profile.
- A `VITE_GROQ_API_KEY` is **embedded in the client bundle**. It is not secret once built or served.
- This setup is fine for a personal prep app. Use a low-value key with spend limits, and rotate or revoke it if exposed.
- Never commit a real key. `.env` is ignored by git; `.env.example` is safe to commit.

## Project structure

```text
src/
  components/
    ai/           AI coach drawer and Markdown rendering
    layout/       Sidebar and top bar
    ui/           Shared cards, chips, modal, progress, topic rows, architecture
    views/        Overview, all topics, section, plan, guide, search
  data/
    sections.ts   Complete question bank from task.txt
    plan.ts       Rounds, 7-day plan, allocations, readiness and advice
  hooks/          Progress, persistence, theme and AI conversation state
  services/       Groq client and system prompts
  utils/          Dates, IDs, focus management, scroll lock and tones
  config.ts       Model, endpoint, timeout and storage keys
  index.css       Design system, themes and responsive layouts
```

## Content and scope

The question bank is transcribed from `task.txt`. The brief notes that its questions are predicted from the job description rather than verified previous interview questions. The original interview invitation mentioned **16–17 October 2026**, which has already passed; the app keeps a pinned task to confirm the updated date with HR.

The project architecture shown in the Interview Guide is illustrative. Only claim components you have actually implemented.
# todo-application
