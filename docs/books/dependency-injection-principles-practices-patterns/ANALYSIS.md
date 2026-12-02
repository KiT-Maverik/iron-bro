# Dependency Injection: Principles, Practices, and Patterns — Iron Bro source audit

## Bibliography and workflow

- **Publication:** Steven van Deursen and Mark Seemann, *Dependency Injection: Principles, Practices, and Patterns* (Manning, 2019), ISBN 9781617294730.
- **Primary source:** user-provided complete publisher PDF (562 PDF pages). Printed page numbers are used below.
- **Publisher:** https://www.manning.com/books/dependency-injection-principles-practices-patterns
- **Repository baseline:** `master` (the active Iron Bro source tree; default `main` contains an older, structurally different catalog).
- **Method:** sequential five-chapter batches; diagnose recurring code/repository-visible problems, then inspect catalog overlap. Record exact book sections in canonical `supportingPublications`. Avoid treating DI-container usage, interface-per-class design, or author-specific C# practices as universal requirements.
- **Review state:** in progress; draft PR. Do not merge without explicit approval.

## Complete chapter coverage

| Chapter | Printed pages | Batch | Status |
| --- | --- | --- | --- |
| 1. The basics of Dependency Injection: What, why, and how | 3–33 | 1 | Pending detailed audit |
| 2. Writing tightly coupled code | 34–51 | 1 | Pending detailed audit |
| 3. Writing loosely coupled code | 52–80 | 1 | Pending detailed audit |
| 4. DI patterns | 83–123 | 1 | Pending detailed audit |
| 5. DI anti-patterns | 124–162 | 1 | Pending detailed audit |
| 6. Code smells | 163–208 | 2 | Not started |
| 7. Application composition | 211–235 | 2 | Not started |
| 8. Object lifetime | 236–280 | 2 | Not started |
| 9. Interception | 281–300 | 2 | Not started |
| 10. Aspect-Oriented Programming by design | 301–340 | 2 | Not started |
| 11. Tool-based Aspect-Oriented Programming | 341–356 | 3 | Not started |
| 12. DI Container introduction | 359–392 | 3 | Not started |
| 13. The Autofac DI Container | 393–426 | 3 | Not started |
| 14. The Simple Injector DI Container | 427–465 | 3 | Not started |
| 15. The Microsoft.Extensions.DependencyInjection DI Container | 466–498 | 3 | Not started |

## Audit rules

- Existing signal: update only accurate book supporting-publication attribution unless the source provides additional useful recognition, context or remediation.
- Distinct new signal: provide evidence gate, causal mechanism, false positives, exceptions, remediation and the supporting book reference.
- Reject stylistic absolutes and accidental duplicate names across catalog categories.
- Document dispositions per chapter, including zero-signal chapters, rejected candidates and review limitations.

## Batch 1 (chapters 1–5)

Work in progress.
