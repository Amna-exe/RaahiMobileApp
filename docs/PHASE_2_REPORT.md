# Phase 2 report: design, dark mode and Urdu layout

Date: 1 January 2027. Baseline: commit `7b3271d`.

## Development checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Consistent type, cards, buttons and headers | Completed | Shared `Text`, `PrimaryButton`, `ScreenHeader`, `Notice` and `SegmentedControl` |
| Contrast, light and dark mode | Completed | Contrast unit tests in both modes, screenshots |
| Loading, empty, success and error states | Completed | Integration tests, screenshots |
| Urdu interface, right to left | Partially completed | Translation tests, screenshots. A native Urdu speaker has not reviewed the wording |
| Small and standard phones | Completed in a browser | Screenshots at 320 × 640 and 360 × 740 |
| Large text | Partially completed | Simulated at 1.5× in a browser. Android's own text setting was not tried |
| Large phones, screen densities, status bar and navigation bar | Not completed | Safe-area spacing is in the code, but checking it needs an Android phone |

## What changed

- **Dark mode.** The app follows the phone's setting. Light-mode text, error, success and warning colours are darker, so they are easier to read.
- **Urdu.** Choosing Urdu now changes the whole interface, not only the questions. Layout, icons and the side panel turn right to left at once, without a restart.
- **Urdu text.** Nastaliq letters are taller than Latin ones, so Urdu lines and the tab bar are taller.
- **Onboarding.** Language comes first, so the remaining steps are in the learner's language. Then country, then test date.
- **Learn.** The second language switch was removed because the header already has one. Topic search finds English and Urdu names.
- **Settings.** It has the same back header as the other screens. The Back link at the bottom was removed.
- **Loading.** Home, Learn and Progress no longer show zeros or "no attempts" before saved data has loaded.
- **Large text.** Home cards use one column above 1.3× text size. The header, switches and tab labels have a limit on growth so they still fit.

## Decisions

| Decision | Reason |
| --- | --- |
| English text is the translation key, in `src/i18n/urdu.ts` | One small file and no new library. A missing translation shows English |
| The `Text` component translates and sets Urdu font, line height and direction | Every screen gets the same treatment |
| Direction is set on the app's root view, not through React Native's global RTL switch | The global switch needs a restart |
| No theme switch in the app | The phone's setting already does this |
| Question text shows both languages in practice | Existing behaviour, kept |

## Test results

| Check | Result |
| --- | --- |
| Unit tests | 64 passed, 0 failed |
| Integration tests | 24 passed, 0 failed |
| Type check, all packages | Passed |
| `validate:data` | Passed, 58 questions. This checks structure, not accuracy |
| Android JavaScript bundle | Exported. This is not an installable app |
| Browser walkthrough | 19 steps passed, including data deletion |
| Screenshots of 16 screens in 4 settings | No text ran off the sides. No interface text was left in English in Urdu mode |

The unit tests check that text colours have a contrast of at least 4.5 to 1 in both modes, and that every interface label has an Urdu translation with the same placeholders.

Found and fixed while testing: the header ran off the screen at large text sizes, Urdu tab labels were cut off, Urdu input hints were on the wrong side, and the crash screen appeared in English.

## Remaining issues

- The Urdu was drafted by AI. A native speaker should review `src/i18n/urdu.ts` before release.
- Nothing has been run on an Android phone. Right-to-left alignment differs between Android and browsers. It was written from React Native's source code and needs a check on a device.
- Source names, such as "UK Highway Code", stay in English in Urdu mode.
- The questions are still unverified, and the app says so.
