# Raahi: screen specs and design tokens
Only screens still to build or change are specified here. Finished screens (Home, Learn, Practice, Quiz, Progress) are in the code. Mockup PNGs in docs/mockups/ show layout only; this file wins for colours and text.

## Tokens (src/theme/colors.ts)
| Token | Value | Use |
|---|---|---|
| primary | #1E00A9 | Accent text, links |
| primaryContainer | #3525CD | Primary buttons, active tab, progress fill |
| primaryFixed | #E2DFFF | Icon chips, selected tint |
| secondary / secondaryFixed | #712AE2 / #EADDFF | Chips |
| surface | #FAF9FF | Screen background |
| card | #FFFFFF | Cards, sheets |
| surfaceLow / surfaceContainer / surfaceHigh | #F1F3FF / #E9EDFF / #E1E8FF | Tiles, tracks, segmented control |
| onSurface / onSurfaceVariant | #121B2E / #464555 | Main / secondary text |
| outline / outlineVariant | #777587 / #C7C4D8 | Borders, inactive icons |
| success / successBg | #16A34A / #F0FDF4 | Correct |
| error / errorBg | #DC2626 / #FEF2F2 | Wrong, destructive |
| warning / warningBg | #F59E0B / #FFFBEB | Notices |

Radius: cards and buttons 12, chips full. 8px grid, 20px screen padding, very soft card shadow.
Typography (Inter): screen title 28/36 bold, section title 20/28 semibold, card title 16/24 semibold, body 16/24, compact 14/20, label 12/16 medium. Urdu: Noto Nastaliq Urdu, +2 size, line height about 2.0, right-to-left.

## Bottom navigation (M2-01)
Tabs: Home (home), Learn (menu-book), Practice (fact-check), Progress (query-stats), Profile (person), MaterialIcons from @expo/vector-icons. Height 64 plus safe-area inset, white-ish background, thin top border (outlineVariant). Active: primaryContainer icon and label, semibold, 4px dot under the icon. Inactive: onSurfaceVariant. Each tab at least 48dp wide with accessibilityLabel ("Home tab"). Hidden on quiz, mock, summary, onboarding.

## Profile (M2-02, test date added in M3-05)
- Header card: circular avatar (primaryFixed, person icon), "Guest", country chip.
- Stat tiles reused from Home.
- Test date card (M3-05 only): "N days until your test" with an Edit button, or "Set your test date". Past date: "Your test date has passed".
- Settings card, rows min 48dp: Country (UK / Ontario chips), Language (EN / اردو segmented, saves raahi.language), Reset progress (error colour). Reset confirm dialog: "Reset progress? This deletes your quiz history, mistakes and bookmarks." Cancel / Reset.
- Card: "Sign-in is planned for a later milestone."
- About card: logo, "Raahi", version "0.4 prototype", disclaimer.

## Splash (M3-01)
Background primaryContainer, white logo (assets/images/splash-icon.png) centred, no text. Hold with expo-splash-screen until fonts and saved settings are loaded.

## Onboarding (M3-02)
Full screen, surface background, no tab bar. Top: 3 progress dots (active primaryContainer, others outlineVariant) and "Skip" at the right.
1. "Where are you taking your test?": two country cards (United Kingdom, Ontario Canada), selected has primaryContainer border and a check.
2. "When is your test?": date picker and text button "I don't have a date yet". Optional.
3. "Choose your language": cards "English" and "اردو". Line: "This sets the language of questions and explanations. You can change it any time."
Bottom: Back (text) and one primary button "Next", becoming "Get started" on step 3 (min height 52). Each step has a primaryFixed circle with a MaterialIcons icon, no image files.

## App bar (M3-03)
Height 56 plus top inset, surface background, no shadow. Left: menu icon (48dp). Then "Raahi" wordmark in primaryContainer. Right: country chip ("UK", "ON", or "Choose country"). On Home, Learn, Practice, Progress, Profile.

## Side panel (M3-04)
Slides from the left, 80% width (max 320), card background, rounded right corners 16, backdrop onSurface at 40%, about 250ms. Top: logo, "Raahi", country chip, close icon. Rows (min 52): Pakistan vs Local rules, My mistakes (count badge), Bookmarks (count badge), Test date (value or "Not set"), Language (EN / اردو), About, Privacy and disclaimer. Bottom: "Version 0.4 prototype". About and Privacy open simple text pages outside the tabs. Hidden during quiz and mock.

## Mock test (M4)
- Practice tab: "Mock test" card per country showing questions, time and pass mark.
- Test screen: top bar with timer (if timed), "Question n of N", flag icon; same option cards as the quiz but no right or wrong feedback; Previous / Next; a "Review" button.
- Review screen: grid of numbers coloured answered, unanswered, flagged; tap to jump; primary "Submit test" with confirm.
- Result: Pass (success) or Fail (error) banner, score and percentage, per-topic rows with bars, primary "Review wrong answers", secondary "Back to Practice".
