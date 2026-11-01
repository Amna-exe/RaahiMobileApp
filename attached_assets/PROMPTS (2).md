# Prompt log and queue (Cursor)
Send one prompt per new chat. Attach the files named with @. After each, test in Expo Go, then tick it here.

## History (Replit, done)
Prompts 3 to 8: Expo SDK 58 upgrade, theme, tabs, Home, rule cards, mistakes, bookmarks, Profile (basic), question bank merge, validation, source line, topic filter.

## Prompt M2-01: bottom navigation  [ ]
Attach: @docs/SCREENS.md @src/theme/colors.ts and the tabs layout file.
```
Implement ONLY M2-01. Edit only the bottom tab bar in the tabs layout to match the "Bottom navigation" section of docs/SCREENS.md (icons, order, height 64 plus safe-area inset, border, 4px active dot, colours, 48dp targets, accessibility labels). Keep it hidden on quiz, mock and summary screens as now. Use only colours from src/theme/colors.ts. Do not touch other files. Run npx tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M2-01).
```

## Prompt M2-02: profile and settings  [ ]
Attach: @docs/SCREENS.md @src/theme/colors.ts the Profile screen and the src/storage/ helpers.
```
Implement ONLY M2-02. Rebuild the Profile tab per "Profile" in docs/SCREENS.md, skipping the test date card. Add raahi.language (en or ur) to the src/storage/ helpers if missing, and make the existing EN / اردو toggles start from it and write to it. Reset progress shows the confirm dialog and clears raahi.attempts, raahi.mistakes and raahi.bookmarks through the helpers. All storage via src/storage/. Reuse the stat tiles from Home. Do not touch other screens. Run npx tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M2-02).
```

## Prompt M3-A: splash, onboarding, app bar  [ ]
Attach: @docs/SCREENS.md, the root layout, icon.png, adaptive-icon.png, splash-icon.png (move to assets/images/).
```
Implement ONLY M3-01, M3-02 and M3-03. Set the icon, Android adaptive icon (background #3525CD) and splash in app.json using the current SDK 58 configuration; use expo-splash-screen to hold the splash until fonts and saved settings load, then route to onboarding or Home. Build onboarding per docs/SCREENS.md outside the tabs, saving raahi.country, raahi.testDate, raahi.language and raahi.onboarded through src/storage/ helpers (install @react-native-community/datetimepicker with npx expo install). Add the shared App bar and use it on the five tabs; the menu icon does nothing yet. Use only theme colours. Run npx tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3-01, TC-M3-02, TC-M3-03).
```

## Prompt M3-B: side panel and test date  [ ]
Attach: @docs/SCREENS.md, the App bar component, the Profile screen, the src/storage/ helpers.
```
Implement ONLY M3-04 and M3-05. Build the side panel as a custom component with React Native Animated and Modal (no drawer library, no new native dependency) per docs/SCREENS.md, connect it to the App bar menu icon, and add the About and Privacy and disclaimer text pages outside the tabs. Counts come from the existing mistakes and bookmarks helpers. Add the test date card to Profile and the "N days until your test" chip on Home. Run npx tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3-04, TC-M3-05).
```

## Do M3a (frontend) before M3b (database)
Put the four mockups in docs/mockups/ named home.png, curriculum.png, quiz.png, progress.png (they came as homedashboard.png, curriculum.png, practice_Exam.png, progress_analytics.png). Commit before each prompt. Attach ONE mockup per prompt (drag the PNG into the chat).

## Prompt M3a-A: shared UI kit and top bar  [ ]
Attach: @docs/SCREENS.md, the home mockup, the src/theme/ files.
```
Implement ONLY M3a-01 (sections "Shared components" and "Top bar" in docs/SCREENS.md). First find yourself: the theme files, the existing App bar component, the side panel, the language setting helper, the five tab screens. Do not create duplicates.
1. From the app folder run: pnpm exec expo install react-native-svg
2. Create src/components/ui/ with ScreenContainer, TopBar, Card, Chip, StatTile, ProgressBar, SegmentedControl, SectionHeader, PrimaryButton and ProgressRing, using only theme tokens (add missing tokens to colors.ts and typography.ts if needed, with the values in docs/SCREENS.md).
3. Replace the existing App bar on Home, Learn, Practice, Progress and Profile with the new TopBar: logo mark and "Raahi" on the left, EN | اردو pill (writes the language setting) and an avatar button that opens the side panel. Do not redesign the screens' bodies yet.
Match the attached mockup for the top bar only. Never hard-code sample names or numbers. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3a-01).
```

## Prompt M3a-B: Home  [ ]
Attach: @docs/SCREENS.md, the home mockup, the Home screen.
```
Implement ONLY M3a-02 (section "Home" in docs/SCREENS.md). Rebuild the Home screen body with the shared components in src/components/ui/ to match the attached mockup, using real data only: test-date chip, "Welcome back", readiness card with ProgressRing and tiles (Answered, Accuracy, Quizzes), Quick Practice Modes grid (Quick quiz, Practice by topic, My mistakes, Full mock test disabled with a "Soon" chip), tip of the day from data/rules.json via the existing RuleRepository, disclaimer. Leave out streaks, XP, waypoint module, road signs drill and hazard video. Keep the existing readiness calculation and empty state. Do not touch other screens. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3a-02).
```

## Prompt M3a-C: Quiz screen  [ ]
Attach: @docs/SCREENS.md, the quiz mockup, the quiz screen.
```
Implement ONLY M3a-03 (section "Quiz" in docs/SCREENS.md). Restyle the quiz screen to match the attached mockup using the shared components. Keep all existing logic exactly as it is: answer feedback, explanation and source line, mistakes saving, bookmark toggle, EN / اردو, summary. Keep the tab bar hidden. Add lettered option cards, topic chip, progress bar, tip box for the explanation, and a bottom "Next" or "Finish" button. Hide the image slot when a question has no image. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3a-03).
```

## Prompt M3a-D: Learn  [ ]
Attach: @docs/SCREENS.md, the curriculum mockup, the Learn screen.
```
Implement ONLY M3a-04 (section "Learn" in docs/SCREENS.md). Rebuild the Learn tab with a Topics | Pakistan vs Local rules segmented control. Topics: search field, summary card, one card per topic for the selected country (read topics and counts through the existing QuestionRepository), tapping a card starts a quiz for that topic using the existing topic filter. Make the topic card accept status and progress props with defaults "Not started" and 0%. Rules segment: keep the existing rule cards and Urdu behaviour unchanged. Match the attached mockup. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3a-04).
```

## Prompt M3a-E: Progress  [ ]
Attach: @docs/SCREENS.md, the progress mockup, the Progress screen.
```
Implement ONLY M3a-05 (section "Progress" in docs/SCREENS.md). Rebuild the Progress tab with an Overview | Saved segmented control. Overview: readiness card, "Score trajectory" bars for the last 6 attempts (plain Views, no chart library, value on top of each bar), and a "Recent attempts" list, all from the existing attempts helper, with empty states. Saved: keep the existing Mistakes and Bookmarks lists unchanged. Do not build category mastery, weak spots or any AI section. Match the attached mockup. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3a-05).
```

## Prompt M3b-A: local database and answer tracking  [ ]
Commit first (git add -A, git commit). Attach: @docs/PRD.md and the src/storage/ and src/data/ folders.
```
Implement ONLY M3b-01 and M3b-02 (section "Milestone 3b" in docs/PRD.md). First find yourself: the src/storage/ helpers, the src/data/ repositories, data/questions.json, data/rules.json, the quiz screen and the root layout. Do not create duplicates.
1. From the app folder run: pnpm exec expo install expo-sqlite
2. Create src/db/ with database open and migrations (PRAGMA user_version) and the schema in the project rules: questions, rules, attempts, answers, mistakes, bookmarks, settings.
3. Seed questions and rules from the JSON files on first launch and whenever a CONTENT_VERSION constant is higher than settings.content_version. Keep the JSON files as the source of truth and keep pnpm run validate:data working.
4. Add SqliteQuestionRepository and SqliteRuleRepository implementing the existing interfaces and switch the app to them.
5. Rewrite the src/storage/ helpers to use the database, with the same function names and return values so screens need no changes. One-time migration: if old AsyncStorage keys raahi.* exist, copy them into the database, set settings.migrated, then delete the old keys.
6. In the quiz, keep each answer in memory and, when the quiz finishes, save the attempt and its answers (question id, country, topic, correct) in one transaction. Mistakes and bookmarks still save immediately. Add a helper getTopicStats(country?) returning {topic, answered, correct}[].
Keep the splash visible until the database is ready. No network. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3b-01, TC-M3b-02).
```

## Prompt M3b-B: Practice hub  [ ]
Attach: @docs/SCREENS.md (section "Practice hub") and the Practice screen.
```
Implement ONLY M3b-03. Find yourself the Practice screen, the quiz screen and the storage helpers. Add a questionsPerQuiz setting (5, 10 or 20, default 10) to the settings helpers. Rebuild the Practice tab as the hub in "Practice hub" in docs/SCREENS.md: Quick quiz (N random questions for the selected country), Practice by topic (the existing topic filter), Practise my mistakes and Practise my bookmarks (a quiz made from the saved question ids for the selected country; disabled with a hint when empty). Reuse the existing quiz screen by passing the question ids or a mode. Use only theme colours, 48dp targets, accessibility labels. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3b-03).
```

## Prompt M3b-C: Progress sections  [ ]
Attach: @docs/SCREENS.md (section "Progress sections") and the Progress screen.
```
Implement ONLY M3b-04. Find yourself the Progress screen and the storage helpers. Rebuild the Progress tab with the four segments in "Progress sections" in docs/SCREENS.md: Overview (existing readiness card and stat tiles), Topics (use getTopicStats for the selected country, weakest first), History (attempts newest first with type chip and score; add a getAttempts helper if missing), Saved (keep the existing Mistakes and Bookmarks lists unchanged). Reuse existing components. Use only theme colours and add empty states. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3b-04).
```

## Prompt M3b-D: Settings screen  [ ]
Attach: @docs/SCREENS.md (section "Settings screen"), the Profile screen, the side panel component.
```
Implement ONLY M3b-05. Find yourself the Profile screen, the side panel, the storage helpers and the About and Privacy pages. Create a Settings screen outside the tabs per "Settings screen" in docs/SCREENS.md with sections Study, Language, Data and About. Add storage helpers clearMistakes, clearBookmarks and resetAll (attempts, answers, mistakes, bookmarks), each used behind a confirm dialog that names what is deleted. Add a "Settings" row on Profile and an item in the side panel that open it, and move duplicate controls out of Profile (keep header, stat tiles, test date card, sign-in note). Set the version text to "0.5 prototype" everywhere. Use only theme colours, 48dp rows, accessibility labels. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3b-05).
```

## Prompt M3b-E: Learn sections  [ ]
Do this after I (Claude) supply data/guides.json. Attach: @docs/SCREENS.md (section "Learn sections"), the Learn screen, data/guides.json.
```
Implement ONLY M3b-06. Add a GuideRepository (interface plus Sqlite implementation seeded from data/guides.json with the same CONTENT_VERSION mechanism) and the guides table. Add the Rules | Guides segmented control to the Learn tab per "Learn sections" in docs/SCREENS.md. Keep the Rules cards unchanged. Never edit the text in data/guides.json. Run pnpm exec tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M3b-06).
```

## Prompt M4: mock test  [ ]
Attach: @docs/SCREENS.md @docs/PRD.md the Practice screen, the quiz screen, the src/storage/ helpers.
```
Implement ONLY M4-01 to M4-04 (section "Milestone 4" in docs/PRD.md and "Mock test" in docs/SCREENS.md). Create src/config/exams.ts with UK (50 questions, 57 minutes, pass 86%) and ON (40 questions, no timer, pass 80%) and a comment that these must be verified against official sources. Build the mock flow outside the tabs, reusing the quiz components. Save results to raahi.attempts with type "mock" via the storage helpers and add wrong answers to raahi.mistakes. Run npx tsc --noEmit and fix errors. Reply with files changed and test steps only (TC-M4-01 to TC-M4-04).
```

## Prompt M5: offline and accessibility  [ ]
```
Implement ONLY M5-01 and M5-02. Audit every screen for loading, empty and error states, accessibilityLabel on all icon buttons, 48dp touch targets and system font scaling, and confirm there are no network calls. Fix only what fails. Run npx tsc --noEmit. Reply with files changed and a short list of what you fixed.
```

## Prompt M6: release readiness  [ ]
Attach: @docs/PRD.md and the files I (Claude) produced: PRIVACY.md, app.json, eas.json, RELEASE.md.
```
Implement ONLY M6-01 to M6-03. Add the About and Privacy pages from docs/PRIVACY.md, merge the supplied app.json and eas.json into the project without removing existing settings, and run npx expo-doctor and npx tsc --noEmit and fix what they report. Reply with files changed and what remains.
```