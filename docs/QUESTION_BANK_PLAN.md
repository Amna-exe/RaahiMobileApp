# Question bank: can Raahi reach 200 UK and 120 Ontario questions?

**Yes, but reviewers set the pace, not the software.** The database and checks can already hold that many. Every question needs a source and a person who can confirm it. None has been confirmed yet.

## Where the bank is now

| | UK | Ontario |
| --- | --- | --- |
| Questions | 69 | 39 |
| Target | 200 | 120 |
| Still to write | 131 | 81 |
| Verified | 0 | 0 |

Before adding more, fix these:

- Eight questions have no exact source: UK-001 to UK-004 and ON-001 to ON-004.
- Near-duplicates to merge or rewrite: UK-003 and UK-B1-06, UK-004 and UK-B1-05, ON-003 and ON-B1-04, ON-004 and ON-B1-09.
- UK-B2-01 gives one built-up speed limit. Wales normally uses 20 mph, so the question should name the nation.
- UK-B2-12 needs checking against Highway Code Rule 195.
- In 46 of 108 questions the right answer is the longest option, which gives it away.
- Road sign questions describe signs in words. The official UK images are [free to use](https://www.gov.uk/traffic-sign-images) with credit, but the app cannot show question images yet.

Batch 3 added 25 Ontario questions and 25 UK road sign and signal questions. The AI checked each against summaries of the linked official pages, not a full reading. Reviewers can fill in [this sheet](content-review/questions_batch3_signs_ontario_review.csv).

## What can be used

| Source | Use |
| --- | --- |
| The Highway Code | Write original questions from it under the Open Government Licence, with attribution |
| Official DVSA revision questions | Only with a [DVSA licence](https://www.gov.uk/guidance/reuse-dvsa-learning-materials), even in a free app. Urdu probably needs the translation licence too |
| Ontario MTO Driver's Handbook | Use it to check facts. Copying its text or images in an app that sells anything [needs a licence](https://www.ontario.ca/page/copyright-information) |
| Questions from other apps or websites | Do not use |

These are working notes, not legal advice.

## Steps for each batch

1. Write 20 to 25 questions from named rules, in English and Urdu, marked `unverified`.
2. Run `pnpm run validate:data`.
3. A qualified instructor checks the answer and explanation against the source.
4. A native Urdu speaker checks the translation.
5. Mark the question `verified` only after both checks, with the exact source and link.
6. Before a public release, run `pnpm run validate:data --release`. It fails while any question is unverified.

## Recommendation

Get the 108 current questions corrected and verified first. That shows how long a batch takes, and the targets can then be planned from that.
