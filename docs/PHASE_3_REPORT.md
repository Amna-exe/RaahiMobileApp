# Phase 3 report: offline database

Date: 1 January 2027. This builds on Phase 2. The schema, decisions and commands are in [DATABASE.md](DATABASE.md).

## Development checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| SQLite tables with keys, constraints, indexes and migrations | Completed | Database unit tests |
| Screens do not use the database directly | Completed | Only `src/storage/` imports it |
| Move AsyncStorage data without loss or duplicates | Completed | Import tests, browser check |
| Handle damaged data | Partially completed | Damaged records are skipped and kept. A damaged file is replaced and kept, but newer progress inside it is not recovered |
| Repeatable demo data and dumps | Completed | The same seed gave an identical dump twice. Each dump is restored to check it |
| Validation scripts | Completed | Validation tests |
| 200 UK and 120 Ontario questions | Not completed | Assessed in [QUESTION_BANK_PLAN.md](QUESTION_BANK_PLAN.md). It needs reviewers |
| Check on an Android phone | Not completed | No device was available |

## What changed for learners

Nothing should look different. Earlier data appears after the update, and mistakes, bookmarks and results are saved as before. New attempts also record which option was chosen.

## Test results

| Check | Result |
| --- | --- |
| Unit tests | 91 passed, 0 failed |
| Integration tests | 25 passed, 0 failed |
| Type check, all packages | Passed |
| `validate:data` | Passed, 58 questions, 11 items to check by hand |
| Android JavaScript bundle | Exported. This is not an installable app |
| Browser walkthrough | 20 steps passed, including progress kept after a reload and full deletion |

Automated tests run the app's real SQL on the SQLite built into Node. The browser walkthrough uses `expo-sqlite` itself, in its WebAssembly form. Android's own version has not been run.

## Remaining issues

- Install an older build on a phone, add data, then update it. That is the real test of the import.
- If a damaged file is replaced, the app does not tell the learner.
- The duplicate check compares words, so it misses some pairs. Known ones are listed in the question bank plan.
- `expo-sqlite` adds native code, so the next Android build must be a full build, not only a JavaScript update.
