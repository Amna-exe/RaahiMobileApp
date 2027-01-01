# Unit test report

Run on 1 January 2027 with Node 22 on Linux. **App: 91 passed, 0 failed. Server: 23 passed, 0 failed.**

Run again with `pnpm --filter @workspace/raahi-mobile test:unit` and `pnpm --filter @workspace/api-server test`.

| Area | Examples, including limits and failures | File |
| --- | --- | --- |
| Question selection | Ten different questions, a bank smaller than ten, unknown topic returns nothing | `quiz.test.ts` |
| Scoring and pass mark | 43 of 50 passes, a score that only rounds up does not, blanks count as wrong, empty test | `quiz.test.ts` |
| Readiness and mastery | Zero without answers, untouched topics lower it, latest answer counts | `progress.test.ts`, `storage.test.ts` |
| Dates | Today accepted, past and nonsense refused | `content.test.ts` |
| Attempts, bookmarks, mistakes, settings | Saved once, overlapping taps, unknown question refused, half-saved quiz undone | `storage.test.ts` |
| Database | Upgrades, failed upgrade undone, earlier data imported once, damaged file replaced | `database.test.ts` |
| Question bank | Shipped file accepted, broken records refused, release blocked while unverified | `validateData.test.ts` |
| Colours and Urdu | Contrast in both themes, no missing translation | `theme.test.ts` |
| AI answers | Invented source, number, link or wrong language withheld, hidden errors, limits | `api-server/test/tutor.test.ts` |

App files are in `artifacts/raahi-mobile/__tests__/unit/`. The database tests use Node's SQLite, not the phone's. The AI tests use a simulated service.
