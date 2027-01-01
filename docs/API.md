# API

The app uses one endpoint, and only for the AI tutor. The full contract is [openapi.yaml](../lib/api-spec/openapi.yaml). After changing it, run `pnpm --filter @workspace/api-spec run codegen`.

## `GET /api/healthz`

Returns `200` and `{"status":"ok"}`.

## `POST /api/tutor`

| Field | Rule |
| --- | --- |
| `country` | `UK` or `ON` |
| `language` | `en` or `ur` |
| `message` | 2 to 500 characters |
| `questionId`, `selectedIndex` | Optional. The quiz question and the option chosen, 0 to 3 |
| `history` | Optional. Up to 6 earlier turns, each up to 1,500 characters |

Unknown fields are refused. Requests may be up to 32 KB.

```json
{ "country": "UK", "language": "en", "message": "What gap should I leave on a wet road?" }
```

| Status | Meaning |
| --- | --- |
| `200` | `status` is `answered` with `rule`, `explanation` and `sources`, or `no_source` |
| `400` | The request is not valid |
| `429` | Too many questions. `Retry-After` gives the wait in seconds |
| `503` | The tutor is switched off, failed, or its answer did not pass the checks |

Errors contain one general sentence and no internal details. There is no login. Limits apply to each network address and to the whole server. Settings are in [AI_TUTOR.md](AI_TUTOR.md#going-live).
