# Raahi (راہی)

Raahi is a driving-theory preparation app for Pakistanis living abroad. It
helps learners practise country-specific questions in English with Urdu
support, review explanations, save mistakes and bookmarks, and track their
progress.

> **Prototype notice:** Raahi is an academic solo project built with AI
> assistance. The question bank contains AI-drafted sample questions and is
> not verified. Raahi is not affiliated with any government body or driving
> test authority.

## Current status

The main deliverable is an Android-first Expo/React Native prototype. The
current question bank includes UK and Ontario content, with local progress
storage and the core Home, Learn, Practice, Quiz, Progress, Profile, settings,
and onboarding flows.

The repository also contains an Express API and PostgreSQL/Drizzle libraries
for planned or server-backed work, plus a browser-based mockup sandbox. These
are separate workspace packages and are not required to run the mobile
prototype.

## Features

- Country selection for the United Kingdom and Ontario, Canada
- English and Urdu question text, answer options, and explanations
- Practice quizzes with immediate feedback
- Topic filtering and source information
- Mistakes and bookmarks that can be opened, practised and removed
- Full mock test with a timer (UK), flags, a final review and a pass result
- Topic progress and a readiness estimate based on saved answers
- Pakistan and local rule comparison, with a verification status on each side
- Optional test-date tracking
- Offline-first mobile prototype using an on-device SQLite database
- Shared TypeScript API schemas and database models for future expansion

## Repository layout

```text
.
├── artifacts/
│   ├── raahi-mobile/       # Expo + React Native application
│   ├── api-server/         # Express API service
│   └── mockup-sandbox/     # Vite browser mockup/preview
├── data/
│   └── raw/                # Importable question batches
├── docs/                   # Product requirements, screen specs, AI usage log
├── lib/
│   ├── api-client-react/   # Generated React API client
│   ├── api-spec/           # OpenAPI specification and generation config
│   ├── api-zod/            # Shared Zod schemas
│   └── db/                 # Drizzle schema and PostgreSQL client
├── scripts/                # Data import and validation utilities
├── package.json            # Workspace-level commands
└── pnpm-workspace.yaml     # Workspace packages and dependency catalog
```

## Prerequisites

- Node.js 20 or newer
- pnpm 10 or newer
- Expo Go for the quickest Android/iOS device preview, or an Android
  emulator
- PostgreSQL only if you are working on the API/database packages

The repository is configured to use pnpm. Do not use npm or Yarn to install
dependencies.


## Commands

Run these from the repository root.

| Command | What it does |
| --- | --- |
| `pnpm install` | Installs every workspace package |
| `pnpm --filter @workspace/raahi-mobile exec expo start` | Starts the app for Expo Go or an emulator |
| `pnpm --filter @workspace/raahi-mobile test` | Runs all unit and integration tests |
| `pnpm --filter @workspace/raahi-mobile test:unit` | Runs the unit tests only |
| `pnpm --filter @workspace/raahi-mobile test:integration` | Runs the integration tests only |
| `pnpm run typecheck` | Type checks every package |
| `pnpm run validate:data` | Checks the structure of the question bank |

## Progress documents

- [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Phase 1 report: changes, decisions, test results and limitations](docs/PHASE_1_REPORT.md)
- [Phase 2 report: dark mode, Urdu layout, test results and limitations](docs/PHASE_2_REPORT.md)
- [Phase 3 report: offline database, import and test results](docs/PHASE_3_REPORT.md)
- [Database: schema, diagram, seeding and dumps](docs/DATABASE.md)
- [Question bank plan](docs/QUESTION_BANK_PLAN.md)
- [Phase 4 report: AI tutor](docs/PHASE_4_REPORT.md)
- [AI tutor: design, safety, settings and going live](docs/AI_TUTOR.md)

## License

This project is released under the MIT license.
