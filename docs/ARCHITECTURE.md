# Architecture

```mermaid
flowchart LR
  subgraph Phone
    Screens[Screens in app/] --> Rules[Quiz and progress rules in src/]
    Screens --> Storage[src/storage]
    Storage --> DB[(SQLite)]
    Bank[data/questions.json] --> DB
    Bank --> Screens
    Screens --> Client[Tutor client]
  end
  Client -- HTTPS, only when asked --> Server[Express server]
  Server --> Passages[Approved passages]
  Server --> AI[Anthropic API]
```

## Packages

| Package | Job |
| --- | --- |
| `artifacts/raahi-mobile` | The app: Expo, React Native, TypeScript and Expo Router |
| `artifacts/api-server` | The tutor endpoint and a health check |
| `lib/api-spec` | The API contract. It generates `lib/api-zod` and `lib/api-client-react` |
| `lib/db` | PostgreSQL starter code. Nothing uses it |
| `artifacts/mockup-sandbox` | Browser preview of early designs. Not shipped |

## Inside the app

| Folder | Holds |
| --- | --- |
| `app/` | One file per screen |
| `components/`, `src/components/ui/` | Shared interface parts |
| `src/quiz/`, `src/progress/` | Scoring and selection rules with no interface code |
| `src/storage/` | The only code that touches the database |
| `src/i18n/` | Urdu text. The English text is the key |
| `src/tutor/` | Calls the server |

## Main decisions

| Decision | Reason |
| --- | --- |
| Keep the original stack | It works. Replacing it would risk working features |
| SQLite on the phone | Works offline, and related answers are saved together or not at all |
| No account | No feature needs one |
| AI key only on the server | Anything inside an app can be extracted |
| Keyword search over passages | 37 passages do not need a vector database, and matches are easy to check |
| Show an AI answer only after checks | Invented sources, numbers and links are withheld |
| Plans screen without payments | Nothing may be sold before the content is verified |

More detail: [database](DATABASE.md), [API](API.md), [AI tutor](AI_TUTOR.md).
