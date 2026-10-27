# Raahi: Milestone 0 requirements

## Purpose
Show a working first slice: pick a country, take a short quiz in English, switch a question to Urdu, and keep the last score on the device.

## Users
Pakistani adults preparing for a driving theory test in the UK or Ontario, Canada.

## M0 requirements
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M0-01 | Country selection | Start screen offers "United Kingdom" and "Ontario, Canada". Only the chosen country's questions appear. | Must |
| M0-02 | Local question data | Questions load from `data/questions.json` through the repository. Each has English and Urdu text, 4 options, 1 correct answer, an explanation and a source reference. Works with no internet. At least 4 questions per country. | Must |
| M0-03 | Quiz flow | One question at a time. Tapping an option shows correct (green) or incorrect (red) state and the explanation. The correct option is always highlighted after answering. "Next" moves on. After the last question a summary shows the score. | Must |
| M0-04 | English/Urdu toggle | A toggle (EN / اردو) switches the question, options and explanation to Urdu with right-to-left text. The selected answer is kept when toggling. | Must |
| M0-05 | Save last result | Country, score and date/time are saved on the device and shown on the Start screen after the app is reopened. | Should |
| M0-06 | Sample notice | The Start screen shows that questions are unverified samples and Raahi is not affiliated with any government body. | Must |

## User flow
Start screen -> choose country -> quiz (answer, see explanation, Next) -> summary (score, Try again, Back to start) -> Start screen shows last result.

## Out of scope for M0
Login, accounts, Firebase, SQLite, mock test timer, rule comparison cards, progress dashboard, signs quiz, paywall, ads, audio, push notifications, any LLM feature.

## Manual test cases
- TC-M0-01: Choose UK. Only UK questions (ids start with UK-) appear. Repeat for Ontario (ON-).
- TC-M0-02: Turn on airplane mode, reopen the app. Questions still load.
- TC-M0-03: Answer one question correctly and one incorrectly. Both states and the explanation show, and the correct option is highlighted.
- TC-M0-04: Toggle to Urdu mid-question. Text is right-to-left and readable, and the chosen answer stays selected.
- TC-M0-05: Finish a quiz, close and reopen the app. The last result is shown on the Start screen.
- TC-M0-06: The sample notice is visible on the Start screen.

## Later milestones (do not build yet)
M1 real SQLite storage. M2 account sign-in. M3 mock test and results. M4 rules comparison and signs quiz. M5 progress and readiness score. M6 report-a-wrong-question. M7 payments and ads.
