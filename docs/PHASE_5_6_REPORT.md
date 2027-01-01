# Phase 5 and 6 report: business model, testing and documents

Date: 1 January 2027. Overall status is in the [completion matrix](COMPLETION_MATRIX.md).

**Later the same day** the owner decided that Raahi will sell nothing. The Plans screen described below was removed.

## What changed

- **Plans screen**, opened from the menu, in English and Urdu. It sells nothing and locks nothing.
- **Smaller app:** unused icon and text fonts are no longer shipped, which cut the exported app from about 19 MB to 7.6 MB.
- **Cleaner app:** 15 unused packages removed. The app asks only for internet access.
- **Privacy fix:** Android backup is off, so the statement that data stays on the phone is true.
- **Android setup:** package name `com.raahi.mobile` and build settings.
- **New tools:** a storage timing command and four phone test scripts.
- **Documents:** requirements, architecture, API, test reports, business model and deployment.

## Decisions

| Decision | Reason |
| --- | --- |
| No buy button, even a disabled one | It would have no working function |
| No price in the app | None is decided |
| Fix vulnerable packages only within the same major version | Larger jumps could break Expo |
| Remove the unused data-fetching wrapper in `app/_layout.tsx` | Nothing used it |

## Test results

| Check | Result |
| --- | --- |
| App tests | 126 passed, 0 failed (91 unit, 35 integration) |
| Server tests | 23 passed, 0 failed |
| Type check, server build, mockup build | Passed |
| Question structure | 58 passed, 0 verified |
| Android and web export | Passed |
| Browser walkthrough | 20 steps passed |
| Phone flows | Not run |
