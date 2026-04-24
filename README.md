# Dispute Terminal / 分歧终端机

> DON'T PANIC — 把团队争执移交给宇宙里最不情愿上班的裁决装置。

[中文说明](./README.zh-CN.md)

An MVP "dispute terminal" for startup teams. Throw disagreements into the machine — **Marvin** delivers the default ruling, and **Deep Thought** descends with a 4.2 % probability.

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Vue 3 + Vue Router + Vite |
| Backend | Express 5 + TypeScript |
| Database | SQLite (better-sqlite3) |
| AI | OpenAI-compatible API (configurable base URL) |
| Monorepo | npm workspaces |
| Container | Docker multi-stage build |

## Quick Start

```bash
# 1. Clone
git clone git@github.com:42task/dispute-terminal.git
cd dispute-terminal

# 2. Environment
cp .env.example .env
# Edit .env — at minimum set OPENAI_API_KEY

# 3. Install & run
npm install
npm run dev:api   # backend  → http://localhost:3008
npm run dev:web   # frontend → http://localhost:5173
```

## First-Run Calibration

The first time you open the frontend, the app enters a **terminal calibration** screen.
Enter your `API Key`, `Base URL`, and `Model Name` — values are saved to SQLite.
After calibration the app redirects to the home page; the calibration UI won't appear again.

`.env` values (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`) still work as backend fallbacks.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev:api` | Start API in watch mode |
| `npm run dev:web` | Start Vite dev server |
| `npm run build` | Build API + Web |
| `npm run test` | Run all tests |
| `npm run test:api` | Backend tests only |
| `npm run test:web` | Frontend tests only |
| `npm run smoke` | End-to-end smoke test |

## Docker

```bash
# Build & run
docker compose up --build

# Or build the image directly
docker build -t dispute-terminal .
docker run -p 3008:3008 -v ./data:/app/data dispute-terminal
```

Persistent data (SQLite DB + uploaded attachments) lives in `/app/data`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3008` | API server port |
| `DATABASE_PATH` | `./data/dispute-terminal.sqlite` | SQLite file path |
| `UPLOAD_DIR` | `./data/uploads` | Attachment storage directory |
| `OPENAI_API_KEY` | — | OpenAI API key |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible endpoint |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model name |
| `LLM_PROVIDER` | `openai` | `openai` or `fake` |
| `DEEP_THOUGHT_PROBABILITY` | `0.042` | Chance of Deep Thought appearing |
| `SCHEDULER_INTERVAL_MS` | `5000` | Ruling scheduler poll interval |

## Project Structure

```
dispute-terminal/
├── apps/
│   ├── api/          # Express backend
│   │   ├── src/
│   │   │   ├── db/           # SQLite setup & migrations
│   │   │   ├── repositories/ # Data access layer
│   │   │   ├── routes/       # API routes
│   │   │   └── services/     # Ruling engine, scheduler, AI providers
│   │   └── tests/
│   └── web/          # Vue 3 frontend
│       ├── src/
│       │   ├── components/
│       │   ├── views/
│       │   └── lib/
│       └── tests/
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## License

MIT
