# Raahi: requirements (remaining milestones)

## Already done (in the code, do not rebuild)
- M0: country choice, quiz with feedback and explanations, EN / اردو toggle, saved results, sample notice.
- M0b: five bottom tabs, Home dashboard with readiness, Pakistan vs Local rule cards (Learn), mistakes and bookmarks (Progress), Practice tab, basic Profile.
- M2 and M3: nav bar, profile and settings basics, splash, onboarding, app bar, side panel, test date.
- M1: 28 questions (14 UK, 14 Ontario) with Urdu and source fields, `npm run validate:data`, source line after answers, topic filter.

## Priority order
M3a first (visual redesign, frontend only), then M3b (local database and sections), M4 (mock test), M5 (polish), M6 (release).

## Milestone 2: navigation and profile
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M2-01 | Bottom navigation | Five tabs in order Home, Learn, Practice, Progress, Profile, styled per docs/SCREENS.md: icons, 4px active dot, 64dp plus safe-area height, 48dp touch targets, accessibility labels. Hidden in quiz, mock and onboarding. | Must |
| M2-02 | Profile and settings | Guest header with country chip; stat tiles; settings rows for country, language (saved to raahi.language, drives the EN / اردو toggles) and Reset progress with a confirm dialog that clears attempts, mistakes and bookmarks; sign-in note card; About card with version "0.4 prototype" and the disclaimer. | Must |

## Milestone 3: look and feel
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M3-01 | Splash screen | Native splash on #3525CD with the white logo. Stays until fonts and saved settings load, then opens onboarding (first launch) or Home. No flash of the wrong screen. | Must |
| M3-02 | Onboarding | Shown once: 3 screens (country, optional test date, language) with dots, Back, Next, Skip, "Get started". Saves country, test date, language, onboarded. Skip marks it done. | Must |
| M3-03 | App bar | Every tab screen has a top bar: menu icon, "Raahi" wordmark, country chip. | Must |
| M3-04 | Side panel | Menu icon opens a left panel with backdrop. Closes by backdrop, close icon or Android back. Items: Pakistan vs Local rules, My mistakes (count), Bookmarks (count), Language, Test date, About, Privacy and disclaimer, version. Not available in quiz or mock. | Must |
| M3-05 | Test date | Profile shows "N days until your test" with Edit, or "Set your test date". Home shows the same chip under the greeting when set. | Should |
| CONT-02 | Add 30 UK questions (batch 2) with source URLs. Acceptance: validation passes; questions show in quiz, topic filter and mistakes list. | Must |
| PROF-01 | Profile settings storage | Saved settings support an optional display name and all local data can be removed without clearing unrelated storage. | Must |
| PROF-02 | Profile tab | Profile shows identity, country, test date, language, quiz stats, edit action, and settings/privacy/help/about links. | Must |
| PROF-03 | Edit profile | User can edit name, country, and optional test date with validation and save/cancel actions. | Must |
| PROF-04 | Settings | User can change default question language and open country, test date, privacy, and help settings. | Must |
| PROF-05 | Privacy and help | Privacy provides on-device deletion with confirmation; Help provides offline FAQ answers. | Must |

## Milestone 3a: visual redesign (frontend only, no new data)
Target look: the four mockups in docs/mockups/ (home, curriculum, quiz, progress). Use only data the app already has. Parts of the mockups that need new features are left out and listed in docs/SCREENS.md.
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M3a-01 | Shared UI kit and top bar | src/components/ui/ has reusable ScreenContainer, TopBar, Card, Chip, StatTile, ProgressBar, SegmentedControl, SectionHeader, PrimaryButton and ProgressRing, using only theme tokens. TopBar on the five tabs: Raahi logo mark and wordmark, EN / اردو pill (changes the content language setting), avatar button that opens the side panel. | Must |
| M3a-02 | Home redesign | Matches the home mockup using real data: test-date chip, greeting, readiness card with ring and tiles (Answered, Accuracy, Quizzes), Quick Practice Modes grid (Quick quiz, Practice by topic, My mistakes, Full mock test shown as coming soon), tip of the day from rules data. Empty states kept. | Must |
| M3a-03 | Quiz screen redesign | Matches the quiz mockup: question counter, bookmark, topic chip, progress bar, question card with English and Urdu text, lettered option cards, tip/explanation box, bottom button. Existing answer behaviour, mistakes and bookmarks unchanged. | Must |
| M3a-04 | Learn redesign | Segmented control: Topics and Pakistan vs Local rules. Topics shows search and one card per topic (icon, question count, status chip, progress bar) and tapping starts topic practice. Rules segment keeps the existing cards. Progress values show "Not started" until M3b. | Must |
| M3a-05 | Progress redesign | Matches the progress mockup using real data: readiness card, score trajectory bars for the last 6 attempts, recent attempts list, and a Saved segment with the existing Mistakes and Bookmarks lists. Category mastery and weak-spot sections are not built yet. | Must |

| M3a-06 | Practice hub | Practice tab shows the selected country and cards per "Practice hub" in docs/SCREENS.md: Quick quiz (10 random questions, a constant for now), Practice by topic (existing topic filter), Practise my mistakes, Practise my bookmarks (last two disabled with a hint when empty), and Full mock test shown as coming soon. The sample notice and country choice stay. | Must |

## Milestone 3b: local database and section expansion
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M3b-01 | Local database | expo-sqlite database with tables questions, rules, attempts, answers, mistakes, bookmarks, settings. Questions and rules are seeded from the JSON files on first launch and whenever CONTENT_VERSION increases. Repositories and src/storage/ helpers use the database with unchanged function names. One-time migration copies any old raahi.* AsyncStorage data, then removes it. Works fully offline. | Must |
| M3b-02 | Answer tracking | Each question answered in a quiz is saved to answers with topic, country and correct yes/no when the quiz finishes. A helper returns per-topic stats (answered, correct) for a country or all. | Must |
| M3b-03 | Practice hub | Practice tab shows the selected country and cards: Quick quiz (N random questions, N from settings), Practice by topic (existing topic filter), Practise my mistakes, Practise my bookmarks. The last two are disabled with a hint when empty. Existing country choice stays. | Must |
| M3b-04 | Progress sections | Progress tab has a segmented control: Overview (readiness card and stat tiles), Topics (accuracy bar per topic, weakest first), History (list of attempts with date, type chip, score; mock shows pass or fail), Saved (existing Mistakes and Bookmarks lists). | Must |
| M3b-05 | Settings screen | Opened from a "Settings" row on Profile and from the side panel. Sections: Study (country, questions per quiz 5 / 10 / 20, test date), Language (content language EN / اردو), Data (Clear mistakes, Clear bookmarks, Reset all progress, each with a confirm dialog), About (version, sources, privacy, disclaimer). Profile keeps a compact summary and the Settings row. | Must |
| M3b-06 | Learn sections | Learn tab has a segmented control: Rules (existing Pakistan vs Local cards) and Guides (one study card per topic from data/guides.json, per country, with EN / اردو text and a source line). Guides content is supplied by the author, not invented by the agent. | Should |

## Milestone 4: mock test
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M4-01 | Setup | Settings in src/config/exams.ts: UK 50 questions, 57 minutes, pass 86%; Ontario 40 questions, no timer, pass 80%. Random questions per country. If fewer questions exist, use all and show a note. | Must |
| M4-02 | Flow | Countdown if timed, flag a question, no feedback during the test, review screen (answered, unanswered, flagged, tap to jump), auto-submit at zero. | Must |
| M4-03 | Result | Pass or fail, score, percentage, per-topic breakdown. Saved to raahi.attempts with type "mock". Wrong answers also go to mistakes. | Must |
| M4-04 | Review wrong answers | Button on the result shows each wrong question with the correct answer, explanation and source line. | Must |

## Milestone 5: offline and accessibility
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M5-01 | States | Every screen has loading, empty and error states. No network calls anywhere. | Must |
| M5-02 | Accessibility | Labels on all icon buttons, 48dp targets, text scales with system font size, readable contrast. | Must |

## Milestone 6: release readiness
| ID | Requirement | Acceptance criteria | Priority |
|---|---|---|---|
| M6-01 | About and privacy | About page with version, sources list and the disclaimer; Privacy policy page (no personal data collected, works offline). docs/PRIVACY.md. | Must |
| M6-02 | App config | app.json: name Raahi, android.package set, version 1.0.0, versionCode 1, icon, adaptive icon, splash, only used permissions. eas.json with a production profile building an .aab. | Must |
| M6-03 | Checks | expo-doctor and tsc pass. docs/RELEASE.md lists the manual Play Store steps. | Must |

## Assumptions to verify
- A-09: Readiness uses the last 3 quizzes. Labels: under 60 Keep practising, 60 to 79 Getting there, 80 or more Looking strong.
- A-11: Exam sizes, timers and pass marks are placeholders until checked against DVSA and MTO sources.
- A-12: No accounts. The profile is a local "Guest". The logo is a placeholder.
- A-15: The mockups were drawn under the working name "Waypoint Theory" with sample data and some features Raahi does not have yet. They are a visual target only.
- A-14: Data stays on the device (SQLite). No cloud database, accounts or sync in v1, which keeps the privacy policy simple (no personal data collected).
- A-13: Questions are original drafts from official guidance and need checking by a licensed driver and a native Urdu speaker before release.

## Out of scope
Streaks, XP, hazard video, audio, AI tutor, road sign drill, curriculum modules and lessons, pass probability, any wording that implies DVSA or MTO endorsement. (Streaks and XP can be added later if the owner decides; they need the database first.)
Login, cloud backend or sync, signs quiz, paywall, ads, audio, streaks, XP, hazard perception, notifications, any LLM feature.

## Manual test cases
- TC-M2-01: Tap all five tabs; the active tab has the dot and highlight. Open a quiz: the bar is hidden. Leave it: the bar returns.
- TC-M2-02: Profile: change country and language, restart the app, both are kept. Reset progress: dialog appears; after confirming, Home shows the empty state and Progress lists are empty. Cancel changes nothing.
- TC-M3-01: Fresh install: splash then onboarding. Later launches go straight to Home.
- TC-M3-02: Finish onboarding with UK, a date and Urdu. Values appear in Profile and Learn text follows Urdu. Skip works. Not shown again.
- TC-M3-03: Every tab shows the same app bar.
- TC-M3-04: Open the side panel; each item goes to the right place; closes three ways; language toggle works.
- TC-M3-05: Set a date; Profile and Home show the days left. Past date shows "Your test date has passed".
- TC-M3a-01: All five tabs show the same top bar. EN / اردو pill changes content language. Avatar opens the side panel. Nothing is hard-coded.
- TC-M3a-02: Fresh data: Home shows the empty state. After a quiz: readiness ring, tiles and counts are correct. Quick quiz, topic practice and My mistakes open the right screens. Full mock test is disabled.
- TC-M3a-03: Answer questions in English and Urdu. Option states, explanation, bookmark and mistakes work exactly as before.
- TC-M3a-04: Learn: search filters topics; tapping a topic starts a quiz of that topic; Pakistan vs Local rules segment still works.
- TC-M3a-05: Progress: bars match your last attempts; the recent list matches Home counts; Saved lists still add and remove.
- TC-M3b-01: Before updating, note your quiz history and bookmarks. After updating, they are still there. Restart Expo Go: data persists. Airplane mode: everything works.
- TC-M3b-02: Finish a quiz. Progress > Topics shows the answered topics with correct percentages.
- TC-M3b-03: Practice shows the hub cards. Quick quiz uses the questions-per-quiz setting. Practise my mistakes lists only mistake questions; it is disabled when there are none.
- TC-M3b-04: Progress segments Overview, Topics, History, Saved all open. History lists finished quizzes newest first.
- TC-M3b-05: Settings opens from Profile and the side panel. Change questions per quiz; the next quiz follows it. Clear mistakes and Clear bookmarks each ask for confirmation and only clear their own list. Reset all progress clears attempts, answers, mistakes and bookmarks.
- TC-M3b-06: Learn shows Rules and Guides. Guides change with the country and the language toggle.
- TC-M4-01: Start a UK mock: question count is min(50, available), timer counts down. Ontario has no timer.
- TC-M4-02: Flag a question; review lists it; jump and return; timer end submits automatically.
- TC-M4-03: Result shows correct pass or fail and a topic breakdown; Home readiness updates.
- TC-M4-04: "Review wrong answers" shows correct option, explanation and source.
- TC-M5-01: Turn on airplane mode: everything still works. Empty states show on fresh data.
- TC-M5-02: Set system font to largest: no clipped text. Screen reader reads all buttons.
- TC-M6-01: About and Privacy pages open and show the right text.
- TC-M6-03: `npx expo-doctor` and `npx tsc --noEmit` pass.