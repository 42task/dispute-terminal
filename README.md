# Dispute Terminal

[Chinese README](./README.zh-CN.md)

An MVP "dispute terminal" for startup teams. Throw disagreements into the machine, let `Marvin` deliver the default ruling, and wait for `Deep Thought` to appear once in a while.

## Local Development

1. Copy the environment file:
   `cp .env.example .env`
2. Install dependencies:
   `npm install`
3. Start the backend:
   `npm run dev:api`
4. Start the frontend:
   `npm run dev:web`

## First-Run Model Calibration

1. The first time you open the frontend, the app enters the terminal calibration screen before the normal product flow.
2. Enter your `API Key`, `Base URL`, and `Model Name`. The values are then saved to SQLite.
3. After calibration succeeds, the app automatically returns to the home page, and the UI no longer exposes a second calibration flow.
4. If the database still has no calibration record, the real ruling pipeline remains disabled.
5. `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL` in `.env` still work as backend fallback settings.

## Testing

1. Backend tests:
   `npm run test:api`
2. Frontend tests:
   `npm run test:web`
3. Full test suite:
   `npm run test`
4. Smoke test:
   `npm run smoke`
5. Work Log package tests:
   `npm run test:work-log`

## Work Log

This repository uses the `tools/work-log` submodule to provide the Work Log package for Codex, Kiro, and Claude Code.
By default, logs are written to `./work-log/raw-YYYY-MM-DD.md` at the project root.

1. Initialize submodules:
   `git submodule update --init --recursive`
2. Install the Codex hook for this project:
   `node tools/work-log/install-codex-work-log.mjs --project .`
3. Install the Kiro hook for this project:
   `node tools/work-log/install-kiro-work-log.mjs --project .`
4. Install the Claude Code hook for this project:
   `node tools/work-log/install-claude-code-work-log.mjs --project .`
5. You can also use the npm scripts:
   `npm run install:work-log:codex`
   `npm run install:work-log:kiro`
   `npm run install:work-log:claude`
6. Restart Codex, Kiro, or Claude Code after installation so the new hook configuration is loaded.
7. If you do not want to commit logs, decide for yourself whether `work-log/` should be added to `.gitignore`.

## Build

1. Build everything:
   `npm run build`

## Docker

1. Build:
   `docker compose build`
2. Run:
   `docker compose up`

Persistent data lives in `./data`, including the SQLite database and uploaded image attachments.
