# Phase 4 report: AI tutor

Date: 1 January 2027. Design, settings and limits are in [AI_TUTOR.md](AI_TUTOR.md).

## Development checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Questions, follow-ups and wrong-answer explanations in English and Urdu | Partially completed | Works with a simulated AI service. Real answers have not been tried |
| Pakistan and local differences | Partially completed | General observations are supplied to the tutor. Pakistani law is not checked |
| Answers only from approved sources | Partially completed | Server tests. The passages still need a person's review |
| Rate limits, validation, hidden key, safe errors | Completed | Server tests |
| Offline fallback to written explanations | Completed | Integration tests, browser check |
| Live service | Blocked | Needs an AI provider key and hosting |

## Test results

| Check | Result |
| --- | --- |
| Server tests | 23 passed, 0 failed |
| App unit tests | 91 passed, 0 failed |
| App integration tests | 33 passed, 0 failed |
| Type check, all packages | Passed |
| Android JavaScript bundle | Exported. This is not an installable app |
| App, built server and simulated AI together in a browser | Passed: answer, no source, offline, Urdu in dark mode |

Found and fixed while testing: the built server stopped at startup because its build left out a package.

## Security changes to the server

- Websites can no longer call the API unless they are listed.
- Requests are limited to 32 KB, and errors no longer reveal internal details.

## Example with the simulated service

These replies were written by hand for the test. They are not real AI output.

| Question | Reply |
| --- | --- |
| On a wet road, what is the minimum gap? | "Leave at least a two-second gap, and double it on wet roads." Source: UK Highway Code, Rule 126 |
| Traffic lights in Ottawa? (UK learner) | No approved source, so no guess |
