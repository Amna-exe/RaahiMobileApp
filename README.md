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
- AI tutor that answers only from approved sources (built, switched off)
- Plans screen showing what is free and what is planned. Nothing is on sale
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

- Node.js 22.13 or newer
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
| `pnpm --filter @workspace/api-server test` | Runs the server tests |
| `pnpm run validate:data` | Checks the structure of the question bank |

## Documents

**Start here:** [what is complete and what is not](docs/COMPLETION_MATRIX.md) and [known limitations](docs/KNOWN_LIMITATIONS.md).

| Topic | Documents |
| --- | --- |
| Product | [Requirements](docs/SRS.md), [business model](docs/BUSINESS_MODEL.md), [question bank plan](docs/QUESTION_BANK_PLAN.md) |
| Design | [Architecture](docs/ARCHITECTURE.md), [database and diagram](docs/DATABASE.md), [API](docs/API.md) |
| AI | [AI tutor](docs/AI_TUTOR.md), [AI usage log](docs/AI_USAGE_LOG.md) |
| Testing | [Unit](docs/UNIT_TEST_REPORT.md), [integration](docs/INTEGRATION_TEST_REPORT.md), [system](docs/SYSTEM_TEST_REPORT.md), [security](docs/SECURITY_REPORT.md), [performance and reliability](docs/PERFORMANCE_RELIABILITY_REPORT.md) |
| Release | [Install and deploy](docs/INSTALL_AND_DEPLOY.md) |
| History | [Roadmap](docs/IMPLEMENTATION_ROADMAP.md), phase reports [1](docs/PHASE_1_REPORT.md), [2](docs/PHASE_2_REPORT.md), [3](docs/PHASE_3_REPORT.md), [4](docs/PHASE_4_REPORT.md), [5 and 6](docs/PHASE_5_6_REPORT.md) |

## License

This project is released under the MIT license.
