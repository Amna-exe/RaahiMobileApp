# Raahi: M0 screen specifications and design tokens

Source: DESIGN.md (Stitch). The mockups may differ slightly; these tokens and rules win.

## Design tokens
| Token | Value |
|---|---|
| primary | #4F46E5 |
| primary-tint (selected/explanation bg) | #EEF2FF |
| background | #F8FAFC |
| card | #FFFFFF |
| border | #E2E8F0 |
| text-primary | #172033 |
| text-secondary | #64748B |
| success / success-bg | #16A34A / #F0FDF4 |
| error / error-bg | #DC2626 / #FEF2F2 |
| warning (notice border) / bg | #F59E0B / #FFFBEB |
| Radius: cards 16, buttons 12, chips full | |
| Spacing: 8px grid, 20px screen padding | |

Typography (Inter): screen title 28/36 bold, section title 20/28 semibold, card title 16/24 semibold, body 16/24, compact body 14/20, label 12/16 medium.
Urdu text: Noto Nastaliq Urdu, font size +2, line height about 2.0, right-to-left.

## S1 Start screen (M0-01, M0-05, M0-06)
- Title "Raahi", subtitle "Driving theory practice in English and Urdu".
- Warning notice box (see replit.md disclaimer).
- Heading "Choose your country" and two tappable cards: "United Kingdom" (subtitle "Theory test practice"), "Ontario, Canada" (subtitle "Written test practice").
- Text at the bottom: "Last result: <country>: <score>/<total> on <date time>" (only if one exists).

## S2 Quiz screen (M0-02, M0-03, M0-04)
- App bar title "<country> quiz" with back arrow.
- Row: "Question n/N" on the left, EN / اردو segmented toggle on the right.
- Progress bar (primary fill, border-colour track).
- Question text (18, semibold).
- Four option cards (min height 56, radius 16, 1.5px border). After answering: correct = green border and bg with check icon; the wrongly chosen one = red border and bg with X icon; options are locked.
- After answering: explanation card (primary-tint bg) with "Explanation", the text, and "Source: <source_ref> (sample, not verified)".
- Full-width primary button "Next" (last question: "See result"), shown only after answering.

## S3 Summary screen (M0-03, M0-05)
- "Quiz complete", large "score / total" in primary colour, text "Your result has been saved on this device."
- Primary button "Try again", outlined button "Back to start".
- The result is saved when the summary is reached.
