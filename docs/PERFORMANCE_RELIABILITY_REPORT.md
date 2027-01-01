# Performance and reliability report

Measured on 1 January 2027 on a Linux server. **These are not phone timings.** Startup, memory, battery and smoothness on Android are unknown.

## Size

| Android JavaScript export | Before | After |
| --- | --- | --- |
| Code | 5.26 MB | 4.72 MB |
| Code and assets | about 19 MB | 7.6 MB |

Most of the saving came from no longer shipping unused icon and text fonts. The installed size will differ, because it also includes native code.

## Speed in a desktop browser

Seven runs each from a local server, 360 × 740.

| Action | Median |
| --- | --- |
| First open until the welcome screen shows | 1.52 s |
| Reopen until Home shows | 0.90 s |

Memory was 10 MB before and 13 MB after 20 quizzes, which shows no large leak.

## Storage with 500 saved quizzes (5,000 answers)

Median of 21 runs with Node's SQLite, except the first row. Repeat with `pnpm --filter @workspace/raahi-mobile run measure`.

| Action | Time |
| --- | --- |
| First open: create tables and copy questions (one run) | 11.8 ms |
| Reopen and list attempts | 2.7 ms |
| List attempts | 0.7 ms |
| Topic progress | 6.2 ms |
| Save a 10-question quiz | 0.2 ms |

## Reliability

| Situation | Behaviour | Evidence |
| --- | --- | --- |
| Save fails | Message and retry, nothing half saved | Integration and unit tests |
| Database is damaged | Set aside, new one started | Unit tests |
| Upgrade fails half way | Undone | Unit test |
| Double taps | Counted once | Integration tests, browser check |
| No internet | Everything but the tutor works. The tutor says why | Tests. Not tried on a phone |
| AI fails or gives a bad answer | Withheld, written explanation stays | Server tests |

## Still to measure on a phone

Cold start, memory and scrolling with Android Studio Profiler, on a low-cost phone with the preview build.
