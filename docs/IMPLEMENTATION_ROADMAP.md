# Raahi: implementation roadmap

The repository has not changed since the audit: `main` is still at commit `8bd5659`, and no other branches or pull requests exist. Every audit finding therefore still applies. Work proceeds in the order below, with tests written alongside each phase.

## Phases

| Phase | Main work | Complexity | Depends on |
| --- | --- | --- | --- |
| 1. Repair | Mistakes, bookmarks, quizzes, mock test, onboarding, navigation, topic progress, Pakistan comparison | Medium | Nothing |
| 2. UI/UX | Spacing, contrast, dark mode, status-bar safety, small screens, large text | Medium | Phase 1 |
| 3. Database | SQLite, versioned migrations, AsyncStorage import, labelled test data, content validation | High | Phase 1 |
| 4. AI tutor | Server endpoint, approved knowledge base, cited bilingual answers, offline fallback | High | Phase 3, an AI provider key, server hosting |
| 5. Business model | Free and premium structure, upgrade screen without payments, cost model | Low | Phase 2 |
| 6. Final testing and documents | System, security, performance and reliability reports, SRS, completion matrix | High | All phases |

## Phase 1 order

1. Set up Jest and record a baseline.
2. Put quiz selection, scoring, readiness and date rules in plain, testable modules.
3. Repair storage, then the screens that use it.
4. Connect the mock test.
5. Fix onboarding and navigation.
6. Restore the Pakistan comparison with a verification status on each side.
7. Run type checks, data validation, unit tests, integration tests and a browser walkthrough.

## Architectural decisions

| Decision | Reason |
| --- | --- |
| Keep Expo, React Native, TypeScript and Expo Router | The structure is sound and builds cleanly |
| Keep AsyncStorage in Phase 1; move to `expo-sqlite` in Phase 3 | Repairs reach users without mixing in a data migration |
| Store each answer inside its attempt now | Topic progress needs it, and Phase 3 can import it into a responses table |
| Keep storage behind `src/storage/` and `src/data/` | Screens will not need rewriting for SQLite |
| Use the existing Express project for the AI tutor | The AI key must never be in the app |
| Search a small approved knowledge base before calling the model | Answers can cite real rules and decline when none match |
| No login | No current feature needs an account |
| No payment processing | The brief asks for structure and documentation, not transactions |

## Dependencies outside the code

| Needed | For | Without it |
| --- | --- | --- |
| AI provider key and server hosting | Live AI tutor | The tutor can be built and tested with a stand-in model only |
| Qualified driving instructor | Verifying questions | Questions stay marked unverified |
| Native Urdu reviewer | Verifying translations | Translations stay marked unreviewed |
| Readable Pakistani traffic law | Verifying the Pakistan side of comparisons | Those statements stay marked as general observations |
| Physical Android phone | Startup, memory and real-device checks | Marked Blocked in the final matrix |

The targets of 200 UK and 120 Ontario questions depend on the reviewers. New questions will not be presented as verified before that review.
