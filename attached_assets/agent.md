# Raahi (راہی): project context for Replit Agent

Raahi is a driving theory test prep app for Pakistanis living abroad. Questions are in English with Urdu support. This is an **academic, solo project** built with AI assistance. Every AI step is logged in `docs/AI_USAGE_LOG.md`.

## Current stage: Milestone 2 (mock test)
Milestones 0, 0b and 1 are done. Build ONLY what docs/PRD.md lists as M2-01 to M2-04.

## Tech rules
- Expo (SDK 58) + React Native + TypeScript + Expo Router. Android first, preview in Expo Go.
- No backend, no login, no server database, no payments, no ads, no AI/LLM feature in the app.
- Local persistence only, with `@react-native-async-storage/async-storage`. Storage keys:
  - `raahi.attempts`: JSON array of `{ country, score, total, finishedAt }` (finishedAt is an ISO date string)
  - `raahi.mistakes`: JSON array of question ids, newest first, no duplicates
  - `raahi.bookmarks`: JSON array of question ids, no duplicates
  - `raahi.country`: last chosen country code (`UK` or `ON`)
- Data files: `data/questions.json` (questions) and `data/rules.json` (Pakistan vs Local rule cards). Read them only through repository classes in `src/data/` (`QuestionRepository`, `RuleRepository`). A SQLite version replaces them later.
- Every question has: id, country (`UK` or `ON`), topic, English and Urdu question text, 4 options (English and Urdu), one correct option, English and Urdu explanation, `source` (short reference, for example "Highway Code, Rule 126") and `source_url`.
- `npm run validate:data` checks `data/questions.json`. Run it after any change to the data.
- Put all storage reads and writes in `src/storage/` helpers. Screens must not call AsyncStorage directly.
- Put all colours in `src/theme/colors.ts` and all font sizes in `src/theme/typography.ts`. Never hard-code a colour in a component.
- Never edit, shorten or "improve" text in the data files.

## UI rules
- App UI is English. Urdu appears only in content (questions, options, explanations, rule cards).
- Do NOT force RTL for the whole app. Apply right-to-left only to Urdu text blocks (`writingDirection: 'rtl'`, right-aligned, line height about 2x font size). Fonts: Inter for UI, Noto Nastaliq Urdu for Urdu text, loaded with expo-font.
- Follow the tokens and screen specs in `docs/SCREENS.md`. Minimum touch target 48dp. One primary button per screen.
- Do NOT add streaks, XP, hazard perception, badges or any feature not in `docs/PRD.md`.

## Working rules
- Ask me before adding anything that is not in `docs/PRD.md`.
- Make small, reviewable changes. Keep files short. Put a comment above each screen naming the requirement IDs it covers (for example `// M0-08`).
- Do not run the preview, take screenshots or re-verify unless I ask. Do not refactor files you were not asked to change.
- When you finish a task, list the requirement IDs done, the files changed and the manual test steps. Do not claim something was tested unless you actually ran it.

## Content disclaimer (must appear in the app)
Questions and rule cards are study drafts based on official guidance (UK Highway Code, Ontario MTO Driver's Handbook) and are not verified by any authority. The 8 original sample questions are AI-drafted and unverified. Raahi is not affiliated with any government body.
