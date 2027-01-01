# System test report

Date: 1 January 2027. **The browser walkthrough passed. Nothing has been tested on an Android phone.**

## Run

| Check | Result |
| --- | --- |
| Web build, whole journey at 360 × 740 | 20 steps passed: first run, quiz with double taps, saved questions, rules in both languages, progress, mock test, every settings screen, restart and data deletion |
| Small screen, 320 × 568 | Home and Practice opened |
| Plans screen | Opened from the menu in English light mode. Checked in Urdu dark mode |
| Twenty quizzes in a row | All finished, no page errors |
| Android JavaScript bundle | Exported. This is not an installable app |
| Android project | Generated. Package name and permissions inspected |

The browser build shares the app's screens and logic, but not Android's keyboard, back gesture, fonts or storage engine.

## Not run

| Check | Why |
| --- | --- |
| Android build | This environment has no Android SDK, and its download site is blocked |
| Maestro phone flows | They need a phone or emulator |
| Screen reader, real offline use, low memory, slow phone | They need a phone |

## Phone flows, ready to run

Four flows are in `artifacts/raahi-mobile/.maestro/`. They were written from the screen code and have never run, so expect to adjust some steps. Install the preview build, install Maestro, then run `maestro test .maestro` from `artifacts/raahi-mobile`.

| Flow | Checks |
| --- | --- |
| `01-quiz-and-restart` | Quiz and bookmark survive closing the app |
| `02-mock-test` | Mock test from start to result |
| `03-urdu-plans-and-delete` | Plans, Urdu, data deletion |
| `04-offline` | First run and quiz in airplane mode |

Check by hand as well: the back gesture during a quiz, TalkBack, the largest text size, dark mode and the tutor without internet.
