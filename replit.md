# Raahi (راہی): project context for Replit Agent

Raahi is a driving theory test prep app for Pakistanis living abroad. Questions are in English with Urdu support. This project is an **academic, solo project** built with AI assistance. Every AI step is logged in `docs/AI_USAGE_LOG.md`.

## Current stage: Milestone 0 (demo prototype)
Build ONLY what `docs/PRD.md` lists as M0. Screens are in `docs/SCREENS.md`.

## Tech rules
- Expo + React Native + TypeScript + Expo Router. Target Android first (preview in Expo Go).
- No backend, no login, no database server, no payments, no ads, no AI/LLM feature in the app.
- Local persistence only: `@react-native-async-storage/async-storage`.
- Questions come from `data/questions.json` via `src/data/questionRepository.ts`.
  - Define a `QuestionRepository` interface and a `JsonQuestionRepository` implementation.
  - Screens must call the repository. Never hard-code questions in components.
  - A SQLite implementation will replace the JSON one in a later milestone.
- Never edit, shorten or "improve" the text in `data/questions.json`.

## UI rules
- App UI is English. Urdu appears only as question content (question, options, explanation).
- Use the design tokens in `docs/SCREENS.md`. Fonts: Inter (UI), Noto Nastaliq Urdu (Urdu text), loaded with expo-font.
- Do NOT force RTL for the whole app. Apply right-to-left only to Urdu text blocks (`writingDirection: 'rtl'`, right-aligned, line height about 2x font size).
- Minimum touch target 48dp. Keep one primary button per screen.

## Working rules
- Do not add features that are not in `docs/PRD.md`. If something is unclear, ask me.
- Make small, reviewable changes. Keep files short and readable.
- Add a short comment above each screen naming the requirement IDs it covers (for example `// M0-03, M0-04`).
- When you finish a task, list the requirement IDs done and the manual test steps.

## Content disclaimer (must appear in the app)
Questions are AI-drafted samples and are not verified. Raahi is not affiliated with any government body.
