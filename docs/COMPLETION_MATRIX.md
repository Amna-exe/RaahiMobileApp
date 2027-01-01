# Completion matrix

Date: 1 January 2027. **Raahi is not ready to publish.** The code for every phase is written, but the questions are unverified and the app has never run on an Android phone.

| Requirement | Implementation | Test Evidence | Status | Remaining Issues |
| --- | --- | --- | --- | --- |
| Repair quizzes, mistakes, bookmarks, onboarding and navigation | Phase 1 | Unit, integration, browser | Completed | |
| Mock test | Timer, flags, review, result | Unit, integration, browser | Partially Completed | The UK test is full length. Ontario has 39 questions, one short of 40 |
| Pakistan and local comparison | Learn screen with a status on each side | Unit, integration | Partially Completed | The Pakistani side is not checked against the law |
| UI, dark mode, small screens, large text | Phase 2 | Contrast tests, screenshots | Partially Completed | Not seen on a phone |
| Urdu interface | `src/i18n/` | Coverage tests, screenshots | Partially Completed | Needs a native reviewer |
| Offline database and import | SQLite, Phase 3 | Unit, integration | Partially Completed | Not run with Android's own storage |
| 200 UK and 120 Ontario verified questions | Plan and checks only | `validate:data` counts 69 and 39, none verified | Not Completed | Needs qualified reviewers |
| AI tutor | Server, passages, checks, screen | 23 server tests, 8 integration tests, browser with a simulated AI | Partially Completed | Passages need review |
| Live AI tutor | Settings and steps documented | None | Blocked | Needs an API key and hosting |
| Business model | `BUSINESS_MODEL.md`, Plans screen | Integration test, browser | Completed | Prices are proposals |
| Premium features | Labelled as planned | None | Not Completed | Not built, by design, until content is verified |
| Unit tests | 91 app, 23 server | All passed | Completed | |
| Integration tests, all 10 scenarios | 36 tests | All passed | Completed | |
| System test in a browser | 20-step walkthrough | Passed | Completed | |
| System test on Android | Four Maestro flows written | None | Blocked | Needs a phone or emulator |
| Security review | `SECURITY_REPORT.md` | Tests, `pnpm audit`, generated Android project | Partially Completed | 22 known vulnerabilities in packages, no independent review |
| Permissions and unused packages | Internet access only, 15 packages removed | Generated Android project | Completed | Recheck in the finished bundle |
| Performance | Size, browser and storage measured | `PERFORMANCE_RELIABILITY_REPORT.md` | Partially Completed | No phone measurements |
| Documents, 15 requested | `docs/` and README | Read against the code | Completed | |
| Android build | Package name, `eas.json`, steps | Project generated, JavaScript exported | Blocked | Needs an Expo account or Android SDK |
| Publish on Google Play | Steps documented | None | Blocked | Needs everything above, a developer account and a privacy policy page |

## Who can unblock what

| Needed | Unblocks |
| --- | --- |
| Qualified driving instructor | Questions, tutor passages, selling the extra |
| Native Urdu speaker | Questions, interface, tutor |
| Expo account and an Android phone | Build, phone tests, phone measurements |
| Anthropic API key and hosting | Live tutor |
| Google Play developer account | Closed test and publishing |
