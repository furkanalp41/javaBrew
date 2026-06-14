# ☕ JavaBrew — Java Academy (1 → 300)

A fast, beautiful, **bilingual (Türkçe / English)** Java learning platform that takes you
from **bytecode** to **JVM internals**, OOP, generics, streams, concurrency and the whole of
**_Effective Java_** — across **300 step-by-step levels** with interactive challenges and a
**real, sandboxed Java compiler** for write-and-run coding tasks.

Built for friends heading into Java internships. Coffee-themed, because Java ☕.

---

## Features

- **300 levels** across 10 modules: Foundations → OOP → Generics & Collections → Functional
  Java → Exceptions → Concurrency → **JVM Internals & Bytecode** → I/O & NIO → Modern Java &
  Tooling → **Effective Java Mastery**.
- **Bilingual** TR/EN with an instant toggle (lessons + UI).
- **Hybrid challenges**: multiple-choice, predict-the-output, fix-the-bug, fill-the-blank,
  re-order-lines, **and real Java** you write in a Monaco editor and run against JUnit tests.
- **Real sandboxed execution**: each submission compiles & runs in a throwaway **JDK 21**
  Docker container (no network, memory/CPU/PID limited, read-only, non-root, hard timeout).
- **Accounts & progress**: email/password auth, XP ("beans"), roast-tier ranks
  (Green Bean → Master Barista), daily streaks, per-module progress, and the **level you've
  reached** front-and-centre.
- **Self-hosted & zero-config**: SQLite + Prisma, no external accounts. Swappable to Postgres.

## Tech stack

Next.js 16 (App Router, RSC) · TypeScript · Tailwind v4 · Auth.js v5 (credentials) ·
Prisma 7 + SQLite · Shiki (lesson highlighting) · Monaco (code editor) · a tiny Node Java-runner
service + Docker (JDK 21 + JUnit 5).

---

## Quick start

**Prerequisites:** Node 20+, pnpm, and Docker (for the code-challenge runner).

```bash
pnpm install                 # installs deps + generates the Prisma client
pnpm prisma migrate dev      # creates the SQLite dev.db (uses .env)
pnpm db:seed                 # optional: demo user → demo@javabrew.dev / coffee123

# 1) build & start the sandboxed Java runner (separate terminal)
pnpm runner:build            # builds the javabrew-runner:21 Docker image (once)
pnpm runner:start            # serves the runner on :8080

# 2) start the app (another terminal)
pnpm dev                     # http://localhost:3000
```

Open the app, **register** an account (or use the demo login), and start at Level 1. Interactive
challenges work without the runner; **code** challenges need `runner:start` running.

Environment lives in `.env` (committed local-dev defaults). For a public deployment, set a real
`AUTH_SECRET` (`openssl rand -base64 32`) and point `DATABASE_URL` at Postgres.

---

## Content & verification

Lessons live as validated JSON in `content/level<id>.json` (schema: `src/lib/schemas.ts`,
curriculum spine: `src/lib/curriculum.ts`). Level 1 (`content/level1.json`) is the gold-standard
format.

```bash
pnpm verify:content          # validates every level + EXECUTES code & predict-output
pnpm verify:content 12 13    # verify specific levels
```

The verifier actually compiles/runs each `code` challenge's reference solution against its JUnit
test and runs every `predictOutput` program to confirm its stated output — so published content
is provably correct. (Requires the runner.)

## Project layout

```
src/app/                 routes: / (landing), (auth)/login|register, (app)/learn, (app)/dashboard
src/components/          ui, brand, nav, i18n, lesson, challenge, progress
src/lib/                 auth, db, curriculum, schemas, content, grading, progress, xp, markdown, i18n
content/                 level<id>.json (authored lessons + challenges) + _meta.json
runner/                  Dockerfile (JDK21 + JUnit) + server.mjs (sandbox HTTP service)
scripts/                 verify-content.mts, author-workflow.js
prisma/                  schema.prisma + seed.ts
```

## Scripts

| Command | What |
|---|---|
| `pnpm dev` / `pnpm build` | run / build the app |
| `pnpm db:migrate` / `db:reset` / `db:seed` / `db:studio` | database |
| `pnpm runner:build` / `runner:start` | Java sandbox image / service |
| `pnpm verify:content [ids…]` | validate + execute-check content |

---

☕ _Small is beautiful, but simple ain't easy._ — Joshua Bloch
