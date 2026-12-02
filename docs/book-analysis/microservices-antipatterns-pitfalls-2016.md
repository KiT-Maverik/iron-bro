# Microservices AntiPatterns and Pitfalls (2016) — Iron Bro analysis

## Publication
- Mark Richards, *Microservices AntiPatterns and Pitfalls*, O'Reilly Media, first edition, July 2016, ISBN 978-1-491-96331-9.
- Primary source: the user-provided 67-page PDF (10 numbered chapters, printed pages 1–54).
- Author-hosted PDF: https://www.developertoarchitect.com/downloads/microservices-pitfalls.pdf
- Publisher listing: https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/
- This PR contains the analysis and original review signal descriptions, not reproduced book chapters.

## Method
Analyze all ten chapters sequentially in batches of five. One draft PR for this book, based on `master`. Identify code/repository-observable engineering risks, compare with existing signals semantically, enrich instead of duplicate, and attribute each qualifying book-supported finding with exact chapter/section in `supportingPublications`. Avoid universalizing 2016 framework examples or prescribing circuit breakers, messaging, synchronous/asynchronous communication, or service count independent of context.

## Complete table of contents and chapter coverage

| Chapter | Title | Status | Result |
| --- | --- | --- | --- |
| 1 | Data-Driven Migration AntiPattern | In progress — batch 1 | Pending recorded signal decisions |
| 2 | The Timeout AntiPattern | In progress — batch 1 | Pending recorded signal decisions |
| 3 | The “I Was Taught to Share” AntiPattern | In progress — batch 1 | Pending recorded signal decisions |
| 4 | Reach-in Reporting AntiPattern | In progress — batch 1 | Pending recorded signal decisions |
| 5 | Grains of Sand Pitfall | In progress — batch 1 | Pending recorded signal decisions |
| 6 | Developer Without a Cause Pitfall | Not started — batch 2 | — |
| 7 | Jump on the Bandwagon Pitfall | Not started — batch 2 | — |
| 8 | The Static Contract Pitfall | Not started — batch 2 | — |
| 9 | Are We There Yet Pitfall | Not started — batch 2 | — |
| 10 | Give It a Rest Pitfall | Not started — batch 2 | — |

## Batch 1 — chapters 1–5
Implementation and overlap audit are in progress. The file is updated when first-batch changes are committed; do not treat candidate counts or coverage as final yet.

## Batch 2 — chapters 6–10
Not started. Stop after the completed first batch and resume only on the user's next `go`.

## Final review
Pending completion of all chapters; draft PR must not be merged without explicit user authorization.
