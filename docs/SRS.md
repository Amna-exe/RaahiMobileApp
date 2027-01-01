# Software requirements

Version 1.0, January 2027. Raahi helps Pakistani learners in the UK and Ontario prepare for the driving theory test in English and Urdu. It is a study aid, not an official product.

## Users and limits

- **Learner:** the only user of the app. No account is needed.
- **Maintainer:** edits the question bank and runs the server.
- Android is the target. iOS is not tested.
- Everything except the AI tutor must work without internet.

## Functional requirements

| ID | The app must | Where |
| --- | --- | --- |
| F1 | Ask for language, country and an optional test date at first run | `app/onboarding.tsx` |
| F2 | Offer quick and topic quizzes with immediate explanations | `app/quiz.tsx`, `src/quiz/` |
| F3 | Save each finished quiz once, with every answer | `src/storage/attempts.ts` |
| F4 | Keep a question in My mistakes until it is answered correctly or removed | `src/storage/mistakes.ts` |
| F5 | Let learners bookmark, open and remove questions | `src/storage/bookmarks.ts` |
| F6 | Run a mock test with flags, review and a pass result, timed for the UK | `app/mock*.tsx` |
| F7 | Show topic progress and readiness from saved answers only | `src/progress/`, `app/(tabs)/progress.tsx` |
| F8 | Compare Pakistani and local rules, showing what is not verified | `app/(tabs)/learn.tsx` |
| F9 | Switch fully between English and Urdu, including reading direction | `src/i18n/` |
| F10 | Answer tutor questions only from approved passages, or say it cannot | `artifacts/api-server/src/tutor/` |
| F11 | Show what is free and planned, without selling anything | `app/plans.tsx` |
| F12 | Delete all stored data after confirmation | `app/privacy.tsx` |

## Quality requirements

| ID | Requirement | How it is checked |
| --- | --- | --- |
| Q1 | Learner data stays on the phone. Tutor questions are the only exception | [Security report](SECURITY_REPORT.md) |
| Q2 | No secret is stored in the app | Scan of the exported app |
| Q3 | A failed save is shown and can be retried | Integration tests |
| Q4 | A damaged database never blocks the app | Unit tests |
| Q5 | Text meets 4.5:1 contrast in both themes | Unit tests |
| Q6 | Layout works from 320 dp wide and with larger text | Browser check |
| Q7 | Unverified content is never shown as verified | Data validation, unit tests |

## Out of scope for this version

Accounts, payments, cloud sync, notifications, road-sign images, driving-school tools and other Canadian provinces.
