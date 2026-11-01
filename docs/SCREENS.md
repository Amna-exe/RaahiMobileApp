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

## Practice hub (M3b-03)
Title "Practice". Country chips (United Kingdom, Ontario) at the top, selected one filled. Then a vertical list of cards (card background, icon chip primaryFixed, title, one-line subtitle, chevron, min height 72):
- Quick quiz: "N random questions" (N from settings).
- Practice by topic: "Choose a topic" (opens the existing topic list).
- Practise my mistakes: "N questions to review". Disabled (onSurfaceVariant, 60% opacity) with "No mistakes yet" when empty.
- Practise my bookmarks: "N saved questions". Disabled with "No bookmarks yet" when empty.
Keep the existing notice box at the top.

## Progress sections (M3b-04)
Title "Progress". Segmented control with four segments: Overview, Topics, History, Saved.
- Overview: the readiness card and the three stat tiles (existing).
- Topics: one row per topic for the selected country: topic name, "correct / answered", a progress bar (primaryContainer on surfaceContainer; bars under 60% use warning), sorted weakest first. Empty state: "Answer some questions to see your topics".
- History: list of attempts, newest first: date, type chip (Quiz or Mock), score "7 / 10" and percent; mock rows show a Pass (success) or Fail (error) chip. Empty state: "No attempts yet".
- Saved: the existing Mistakes (n) | Bookmarks (n) segmented lists and EN / اردو toggle.

## Settings screen (M3b-05)
Outside the tabs, back arrow and title "Settings". Section titles in section style, each section a card with rows of min height 56:
- Study: Country (UK / Ontario chips), Questions per quiz (5 / 10 / 20 segmented), Test date (value or "Not set", opens the date picker).
- Language: Content language (EN / اردو segmented) with a note "Questions and explanations. The app menus stay in English."
- Data: Clear mistakes, Clear bookmarks, Reset all progress (error colour). Each opens a confirm dialog naming exactly what is deleted.
- About: Version "0.5 prototype", Sources (opens the sources text page), Privacy and disclaimer, and the disclaimer text.
Profile shows a "Settings" row (chevron) and keeps the guest header, stat tiles and test date card.

## Learn sections (M3b-06)
Title "Learn". Segmented control: Rules | Guides, then the UK / Ontario switch and EN / اردو toggle. Rules: existing cards. Guides: one card per topic (topic title with chip, 3 to 5 short bullet points, a "Remember" box, source line in small muted text), from data/guides.json. Empty state: "Guides are coming soon".

# Visual redesign M3a (overrides the older Home, App bar, Quiz, Learn and Progress layouts)
Mockups: docs/mockups/home.png, curriculum.png, quiz.png, progress.png. Follow layout, spacing and card styles. Use theme tokens, not the exact colours in the PNGs. Sample text and numbers in the mockups are placeholders.

## Left out on purpose (not built yet)
Streak pill and card, XP, "Current Waypoint" module card, Road Signs drill, Hazard Video, audio buttons, AI Tutor, pass probability, "Category B", the user's name and photo, "DVSA" wording, category mastery and weak-spot cards (need the M3b database), road sign image slot in questions (hide when a question has no image).

## Shared components (M3a-01), src/components/ui/
ScreenContainer (surface background, 20px padding, scroll, bottom space for the tab bar), Card (card background, radius 12, soft shadow), Chip (full radius; variants primaryFixed, secondaryFixed, success, error, neutral), StatTile (surfaceLow, centred value and label), ProgressBar (4 to 8px height, primaryContainer on surfaceContainer, optional colour), SegmentedControl, SectionHeader (title left, optional action text right in primary), PrimaryButton (min height 52, radius 12, optional trailing arrow icon), ProgressRing (react-native-svg, install with pnpm exec expo install react-native-svg; ring primaryContainer on surfaceContainer, centre slot).

## Top bar (M3a-01)
Height 56 plus top inset. Left: small logo mark (primaryContainer rounded square with the white road mark, 28) and "Raahi" wordmark. Right: EN | اردو pill (surfaceHigh, active side in primary bold, 48dp tall touch area; writes the language setting) and a circular avatar button (primaryFixed with person icon, 40; opens the side panel, accessibilityLabel "Open menu"). Replaces the menu icon and country chip. Show the selected country in the screen subtitle instead.

## Home (M3a-02), see homedashboard mockup
1. Top bar.
2. If a test date is set: chip "Test in N days" (secondaryFixed with a dot).
3. Title "Welcome back" and subtitle "Practice for your <country> test" (or "Choose a country to begin"). Under it, if the UK or Ontario exam config exists, a small line "Target: pass mark 43 / 50" (from src/config/exams.ts; hide if not available).
4. Readiness card: icon chip and "Exam Readiness" with the label chip (success tint) on the right; big percentage with a primary "%"; text "Estimate based on your last N quizzes. Not a guarantee of passing."; ProgressRing on the right with a navigation icon and LOW / MEDIUM / HIGH under it (under 60 LOW, 60 to 79 MEDIUM, 80 or more HIGH); three StatTiles: Answered, Accuracy, Quizzes. Empty state: "Take a quiz to see your readiness".
5. SectionHeader "Quick Practice Modes" with "Tap to launch". 2x2 grid of cards (icon chip, small chip at top right, title, subtitle): Quick quiz (bolt; chip "10 Qs"; "Bite-sized review"), Practice by topic (list; chip "N topics"; "Pick a topic"), My mistakes (bookmark-border or error-outline, error tint; chip "n saved"; "Targeted fixes"; opens Progress > Saved), Full mock test (timer; chip "Soon"; "Timed exam"; disabled until M4).
6. Tip of the day card (primaryFixed tint, lightbulb chip): "Tip of the day:" and the tip_en text from data/rules.json for the selected country, picked by day of the year, with tip_ur below in Urdu style.
7. Small disclaimer text at the bottom.

## Quiz (M3a-03), see practice_Exam mockup
Tab bar stays hidden in quizzes (differs from the mockup on purpose). Keep all existing answer logic.
- Header row: "Question n / N" (n bold) on the left; bookmark icon button on the right (and the timer pill later in M4).
- Row: topic chip (uppercase label, secondaryFixed) and a small label "Practice" with a dot. Under it a ProgressBar for n / N.
- Question card: English question (section title weight), the Urdu question below in secondary colour, right-to-left. Image slot only if the question has an image.
- Options: cards with a letter circle (A to D, surfaceLow; primaryContainer with white text when selected), English text, Urdu text below in secondary colour (RTL), and a round indicator on the right. After answering: correct card in success style, a wrong choice in error style.
- After answering: tip box (primaryFixed tint, lightbulb) with the explanation in the current language, then the source line.
- Bottom: one PrimaryButton "Next" (or "Finish" on the last question). A back button only if the existing quiz supports going back.

## Learn (M3a-04), see curriculum mockup
- Top bar. Eyebrow in primary uppercase: "UK HIGHWAY CODE" or "ONTARIO DRIVER'S HANDBOOK" (by selected country). Title "Study topics". Subtitle "Topics covered by the questions in Raahi."
- SegmentedControl: Topics | Pakistan vs Local rules. The country switch stays for the Rules segment.
- Topics segment: search field (filters by topic name, local state); a summary card "N topics · M questions"; then one card per topic for the selected country: icon chip (MaterialIcons mapped by topic, with a default), status chip ("Not started" until M3b), "N Questions", the topic name, ProgressBar and percent (0% until M3b). Tapping a card starts a quiz of that topic. Build the card to accept status and progress props so M3b can feed real values.
- Rules segment: the existing rule cards unchanged.

## Progress (M3a-05), see progress_analytics mockup
- Top bar, eyebrow "YOUR PROGRESS", title "Progress & readiness", subtitle "Based on your recent quizzes".
- SegmentedControl: Overview | Saved.
- Overview: Readiness card (big %, label chip, "Estimate based on your last N quizzes. Not a guarantee of passing."); "Score trajectory" card with up to 6 bars (last attempts, oldest left, value on top of each bar, latest bar in primaryContainer and the others in surfaceHigh), drawn with plain Views and no chart library, plus a dashed target line at the pass mark when available; "Recent attempts" card listing the latest 3 to 5 attempts (round badge, type, date, score and percent; Pass or Fail chip only for mock attempts). Empty states for each card.
- Saved: the existing Mistakes (n) | Bookmarks (n) lists and EN / اردو toggle unchanged.