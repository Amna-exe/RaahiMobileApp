# Integration test report

Run on 1 January 2027. **35 passed, 0 failed.** The tests open the real screens with the real storage code. Device storage uses Node's SQLite, and the tutor's server is simulated.

Run again with `pnpm --filter @workspace/raahi-mobile test:integration`.

| Scenario you asked for | Test | Result |
| --- | --- | --- |
| Complete a quiz and save it | completes a quick quiz from Home, saves it once and records the wrong answer | Passed |
| Wrong answer recorded | Same test | Passed |
| Open My mistakes | Same test | Passed |
| Bookmark and retrieve | bookmarks a question, lists its text, opens it and removes it | Passed |
| Remove a bookmark | Same test | Passed |
| Mock test saved | runs from Home to a saved result, with blanks reviewed but not stored as mistakes | Passed |
| Profile update persists | keeps a profile change after the app restarts | Passed |
| Restart keeps progress | keeps quiz progress after the app restarts | Passed |
| Tutor request | opens from an answered question and shows the rule, its source and the explanation apart | Passed |
| AI unavailable | Tests for no connection, limits and server failure | Passed |

Also covered: first run, language switching, double taps, failed saves, data deletion, earlier app data and the Plans screen.

"Restart" here means closing the screens and database, then opening both again. It is not an Android process restart. The app and the built server were also run together in a browser with a simulated AI service in Phase 4.
