# Database

Raahi stores everything on the phone in one SQLite file, `raahi.db`, through `expo-sqlite`. No data leaves the phone.

## How the code is arranged

Screens never see SQL. They call functions such as `saveAttempt` and `loadBookmarks` in `src/storage/`. Those use `read` and `write` from `src/storage/database/index.ts`.

| File in `src/storage/database/` | Job |
| --- | --- |
| `index.ts` | Opens the file, runs work in order, replaces a damaged file, deletes all data |
| `migrations.ts` | The schema, one entry per version |
| `questionSync.ts` | Copies the shipped questions into the database when they change |
| `legacyImport.ts` | Brings in data from versions that used AsyncStorage |

## Tables

```mermaid
erDiagram
  questions ||--|{ question_options : has
  questions ||--o{ responses : "answered in"
  questions ||--o| bookmarks : "saved as"
  questions ||--o| mistakes : "missed as"
  attempts ||--o{ responses : contains

  profile {
    INTEGER id PK "always 1"
    TEXT display_name "1 to 30 characters"
    TEXT country "UK or ON"
    TEXT test_date
    TEXT language "en or ur"
    INTEGER onboarded
  }
  questions {
    TEXT id PK
    TEXT country "UK or ON"
    TEXT topic
    TEXT text_en
    TEXT text_ur
    INTEGER correct_index "0 to 3"
    TEXT explanation_en
    TEXT explanation_ur
    TEXT source
    TEXT source_ref
    TEXT source_url
    TEXT verification_status "unverified or verified"
    INTEGER sort_order
    INTEGER active
  }
  question_options {
    TEXT question_id PK, FK
    INTEGER position PK "0 to 3"
    TEXT text_en
    TEXT text_ur
  }
  attempts {
    INTEGER id PK
    TEXT country
    TEXT type "quiz or mock"
    INTEGER score "0 to total"
    INTEGER total
    TEXT finished_at
  }
  responses {
    INTEGER attempt_id PK, FK
    INTEGER position PK
    TEXT question_id FK
    TEXT topic
    INTEGER selected_index "empty when blank"
    INTEGER correct
  }
  bookmarks {
    INTEGER id PK
    TEXT question_id FK "unique"
  }
  mistakes {
    TEXT question_id PK, FK
    INTEGER selected_index
    INTEGER correct_index
    TEXT type "mock or practice"
    TEXT finished_at
  }
  app_meta {
    TEXT key PK
    TEXT value
  }
```

- **Topic progress** is the view `topic_progress`. It is worked out from the latest answer to each question, so it cannot disagree with the answers.
- **Attempts** are unique by country, type and finish time. Saving one twice has no effect.
- **Indexes** cover questions by country and topic, attempts by time, and responses by question.
- **`app_meta`** records which question bank was copied and the result of the import from earlier versions.

## Decisions

| Decision | Reason |
| --- | --- |
| `data/questions.json` stays the source of the questions, and screens read it from memory. The database holds a copy | Foreign keys and topic progress need the questions in the database. The JSON file is easier to review |
| A question removed from the app is switched off, not deleted | Saved answers and bookmarks refer to it |
| All database work runs in one queue | Quick taps cannot overwrite each other |
| AsyncStorage data stays after the import | The brief says not to delete user data. It is also a spare copy. "Delete all my data" removes it |
| A damaged file is kept and a new one started | The app stays usable. Data from before the database is imported again. Newer progress in the damaged file is not recovered automatically |

## Changing the schema

Add a new entry to the end of `MIGRATIONS`. Never edit an entry that has been released. Each entry runs in a transaction, so a failure leaves the previous version in place. An older app refuses to open a newer database and does not change it.

## Demo data and dumps

| Command | Result |
| --- | --- |
| `pnpm run db:seed` | Builds `artifacts/raahi-mobile/.data/raahi-demo.db` with the shipped questions and a learner named "DEMO learner". The same command always gives the same data |
| `pnpm run db:dump` | Writes that database to `.data/raahi-demo.sql`, restores it in memory and compares row counts |
| `pnpm run db:dump my.db my.sql` | Does the same for another Raahi database file |
| `pnpm run validate:data` | Checks structure, translations, duplicates and sources |
| `pnpm run validate:data --release` | Also fails while any question is unverified |

Demo data is never bundled with the app, and `.data/` is not committed.
