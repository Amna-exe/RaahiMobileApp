# Security report

Date: 1 January 2027. This is a review by the AI that wrote much of the code, not an independent test.

## Changes in this phase

- **Backup:** Android would have copied learner data to the owner's Google account, while the privacy page says it stays on the phone. Backup is now off. The cost is that progress does not move to a new phone.
- **Permissions:** the app asks only for internet access. Location, camera and photo packages were unused and are gone. Storage, overlay and vibration are blocked.
- **Packages:** 15 unused packages were removed from the app. Known vulnerabilities fell from 99 to 22, with no critical ones left.

## Findings

| Area | State | Evidence |
| --- | --- | --- |
| SQL injection | Protected. Values are passed separately from SQL | `storage.test.ts` |
| Request checking | Unknown fields, wrong types and long text refused, 32 KB limit | Server tests |
| AI key | Only on the server. No key or key name found in the exported app | Text search of the web and Android exports |
| Rate limits | Per address and overall | Server tests |
| Other websites | Refused unless listed | Server tests |
| Error messages | General sentence only | Server tests |
| Instructions hidden in a question | Kept inside a marked section. Answers are still checked | Server tests. Not tried on a live model |
| Deletion | Removes the database and earlier data | Unit test, integration test, browser check |
| Data at rest | Not encrypted by Raahi. Android's app sandbox protects it. It holds a name, test date and results | Code review |
| Login | None, because no feature needs one | |

Permissions were read from the generated Android project. Libraries can add more during a build, so check the list again in the finished app bundle.

## Remaining vulnerabilities: 5 high, 15 moderate, 2 low

Each needs a new major version of a package that another package depends on. Forcing them could break the app.

| Package | Where it is used | Exposure |
| --- | --- | --- |
| `zod` (high) | Server request checks | Memory use with very large lists. The 32 KB request limit reduces this. Upgrade before going live |
| `domutils` (high), `css-what` | Inside `react-native-svg`, for SVG style sheets | The app loads no SVG files from outside |
| `parse5` (high) | Test tools | Not in the app |
| `glob`, `minimatch` | Build and test tools | Not in the app |

Run `pnpm audit` before each release.

## Before the tutor goes live

- Upgrade `zod`, and host over HTTPS.
- Set `TRUSTED_PROXIES` correctly, or limits will be wrong.
- Set a spending limit with the AI provider. There is no login, so anyone who finds the address can use the allowance.
