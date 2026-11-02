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
- Mistakes and bookmarks for later review
- Saved quiz results and progress summaries
- Optional test-date tracking
- Offline-first mobile prototype using local device storage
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



This project is released under the MIT license.
