# AI tutor

Raahi's Bilingual Driving Theory Tutor answers driving theory questions in English or Urdu from a small set of passages based on official sources. It is optional, and the rest of the app works offline without it.

**It is built but not live.** It has only been tested with a simulated AI service, so the quality of real answers is unknown.

## How a question is answered

```mermaid
flowchart LR
  A[Phone] -->|question, country, language| B[Server: check and limit]
  B --> C[Find matching passages]
  C -->|none| N[Say there is no source]
  C -->|up to 4| D[Claude]
  D -->|not covered| N
  D --> E[Safety checks]
  E -->|pass| F[Rule, source, explanation]
  E -->|fail| G[Unavailable: show written explanation]
```

| Part | File |
| --- | --- |
| Screen | `artifacts/raahi-mobile/app/tutor.tsx` |
| Phone's request and reply checks | `artifacts/raahi-mobile/src/tutor/client.ts` |
| Passages | `artifacts/api-server/src/tutor/passages.json` |
| Search, prompt, model, safety checks | `artifacts/api-server/src/tutor/` |
| Rate limits | `artifacts/api-server/src/middlewares/rateLimit.ts` |
| API description | `lib/api-spec/openapi.yaml`, `POST /api/tutor` |

## Passages

There are 37: 24 for the UK and 13 for Ontario. Each has a link and the date it was checked.

**A person must review them before launch.** They were written on 1 January 2027 from AI summaries of the GOV.UK and Ontario.ca pages. They were not compared word for word with the originals.

The question bank is not used as a source, because its questions are unverified. Notes about Pakistan are general observations, and the tutor is told to say so.

Search matches keywords in both languages. It is simple and easy to inspect, but it can miss unusual wording. In that case the tutor says it has no source.

## Safety

| Risk | What stops it |
| --- | --- |
| Invented rules | Claude is told to use only the passages. With no matching passage, it is not called |
| Invented sources | The server rejects any source it did not supply, and adds the links itself |
| Invented numbers | Digits in the rule must appear in the cited passage |
| Contradicting the question bank | The server uses its own copy of the answer and rejects a reply that supports another option |
| Hidden instructions in a question | Learner text is marked as data and cannot close its own tag. The reply must have a fixed shape |
| Large bills | 8 questions a minute and 40 a day per address, 500 a day in total |
| Leaked key or errors | The key stays on the server. The phone gets a general message. Logs leave out the learner's words |

These checks cannot prove an answer is right. A wrong statement without a number could still pass, which is why every answer shows its source and a warning.

## Model

The default is `claude-opus-5-6` at low effort, and `TUTOR_MODEL` changes it. If Claude declines a request, Anthropic's recommended fallback model is tried in the same call. Anthropic keeps requests to this model for 30 days.

At list prices of $4 per million input tokens and $20 per million output tokens, an answer may cost about 1 to 2 US cents. This is an estimate from assumed lengths, not a measurement.

## Going live

1. Review `passages.json`.
2. Host the API server over HTTPS.
3. Set the server settings below.
4. Try real questions in both languages and have the answers reviewed.
5. Build the app with `EXPO_PUBLIC_API_URL` set to the server's address. Without it, the app hides the tutor.
6. Update the Play Store privacy policy and data safety form, because questions leave the phone.

| Server setting | Default | Meaning |
| --- | --- | --- |
| `TUTOR_ENABLED` | off | Must be `true` |
| `ANTHROPIC_API_KEY` | none | Keep it in the host's secret store |
| `TUTOR_MODEL` | `claude-opus-5-6` | Claude model |
| `TUTOR_PER_MINUTE`, `TUTOR_PER_DAY`, `TUTOR_TOTAL_PER_DAY` | 8, 40, 500 | Limits |
| `TRUSTED_PROXIES` | 0 | Proxies in front of the server. If this is wrong, all learners may share one limit |
| `ALLOWED_ORIGINS` | none | Websites that may call the API. The phone app does not need this |

## Limits

- Counts are kept in memory. They reset on restart and are not shared between servers.
- Anyone who finds the address can use the API up to the limits, because there is no login.
- The chat is lost when the screen closes.
