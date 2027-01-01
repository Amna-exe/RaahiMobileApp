# Phase 1 report: functional repairs

Date: 1 January 2027. Baseline: commit `8bd5659`.

## Development checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| 1.1 Mistakes, bookmarks, quizzes, topic progress, readiness | Completed | Unit and integration tests, browser walkthrough |
| 1.2 Full mock test | Completed | Scoring unit tests, mock integration test, browser walkthrough |
| 1.3 Onboarding, dates, navigation | Completed | Integration tests, browser walkthrough |
| 1.4 Pakistan comparison | Partially completed | Four cards restored. The Pakistani side is not source-checked, and adding more cards waits on readable Pakistani traffic law |
| Check on an Android phone | Not completed | No device was available |

## What changed

- **Mistakes.** Practice and mock mistakes appear in one list, once per question. Answering one correctly in a mistakes quiz, or after opening it from the list, clears it.
- **Quizzes.** One module, `src/quiz/selection.ts`, decides the questions for every quiz. Home and Practice both give 10. Retrying a topic keeps the topic.
- **Results.** The quiz saves its own result before opening the summary, so going back cannot save it twice.
- **Double taps.** A second tap on Next no longer answers the following question. Each question starts at the top of the page.
- **Mock test.** Reached from Home and Practice through a page that shows its length, time, pass mark and source.
- **Onboarding.** A country is required before Skip appears. Learners who skipped it in an earlier version are asked once and keep their other data.
- **Links.** A link opens its own screen instead of Home.
- **Damaged data.** Unreadable records are skipped. The original text is kept under a `.damaged` key before the next save.

## Decisions

| Decision | Reason |
| --- | --- |
| Readiness is the accuracy of the last 5 attempts × (0.5 + 0.5 × share of topics tried) | Uses recent results and topic coverage, as asked. The weights are a design choice, not a validated prediction |
| A topic is mastered at 80%, using the latest answer to each of its questions | Old mistakes stop counting once corrected |
| Blank mock answers count as wrong but are not added to mistakes | A blank shows lack of time, not a misunderstanding |
| Settings are written one field at a time | Two screens saving together could undo each other |
| `src/data/resultStorage.ts` was removed | It saved a last result that no screen read. Attempts hold the same data. Delete all data still clears its key |
| The mock uses fewer questions than the real test where the bank is small, and says so | Repeating or inventing questions would mislead |

### Exam settings

| Test | Setting | Source |
| --- | --- | --- |
| UK | 50 questions, 57 minutes, 43 correct (86%) | [GOV.UK](https://www.gov.uk/theory-test/multiple-choice-questions) |
| Ontario | 80% to pass, no time limit | [DriveTest](https://drivetest.ca/tests/knowledge-tests/) |
| Ontario | 40 questions | Unofficial guide (g1.ca). Not confirmed by DriveTest, and the app says so |

## Test results

| Check | Result |
| --- | --- |
| Unit tests | 57 passed, 0 failed |
| Integration tests | 21 passed, 0 failed |
| Type check, all packages | Passed |
| `validate:data` | Passed, 58 questions. This checks structure, not accuracy |
| Android JavaScript bundle | Exported. This is not an installable app |
| Browser walkthrough, 360 × 740 and 320 × 568 | 20 steps passed after the fix below |

Integration tests render the real screens with simulated device storage. They cover scenarios 1 to 8 of the brief. Scenarios 9 and 10 need the AI tutor from Phase 4.

Failures found and fixed while testing:

- A double tap on Next answered the next question. Found in the browser walkthrough and now covered by a test.
- Edit profile could overwrite typing if saved values loaded late. The form now appears after loading.

## Known limitations

- None of the 58 questions has been verified by a qualified person, and no native speaker has reviewed the Urdu.
- The bank holds 44 UK and 14 Ontario questions, so both mocks are shorter than the real tests.
- There are no road sign images and no hazard perception.
- Attempts saved before this version hold no individual answers, so they count towards accuracy but not topic progress.
- The date picker does not work in the browser preview. It is covered by component tests but has not been tried on a phone.
- Most screen labels are still English when Urdu is selected. Dark mode and large text belong to Phase 2.
- Leaving a mock test, or the system closing the app during one, loses its answers.
