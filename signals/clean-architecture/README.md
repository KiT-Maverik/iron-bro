# Clean Architecture — source review and signal extraction

**Book:** Robert C. Martin, *Clean Architecture: A Craftsman's Guide to Software Structure and Design*, Pearson / Prentice Hall, ISBN 978-0-13-449416-6. [Official publisher catalog](https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166).

**Scope:** source-based, chapter-by-chapter extraction of actionable code-review signals, building on [Clean Code PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31) and the existing Iron Bro catalog.

## Editorial protocol

1. Inspect the book's **actual chapter** and concrete examples before deciding. Record every chapter, including chapters that yield no independent signals.
2. Compare the proposed review condition (not merely its label) to all existing signals, including records on other open PRs. **Reuse and enrich first; never create a second ID for the same actionable defect.**
3. If an existing signal already covers it, preserve its identity and earlier attribution, append a precise **Clean Architecture** entry to `supportingPublications`, and strengthen detection/remediation/false-positive guidance **only when** the chapter adds specific evidence. Where useful, append a short `Clean Architecture source note` identifying the book and printed page.
4. Create `CA-...` records only for genuinely independent, testable failure modes. Each new document must have a bottom-of-document `## Source note` explicitly attributing **Clean Architecture — Robert C. Martin**, with chapter/printed page and a distinction between the author's claim and our editorial inference.
5. The book expresses architectural opinions. Do not convert preferences, hypothetical future flexibility, project-level outcome metrics, or rhetorical examples into automatic code defects. Document exceptions and the evidence needed before recommending a fix.
6. Cite the publisher's book page for bibliographic provenance; add chapter and printed page references (PDF file pagination has an offset). Do not upload the book text or reproduce long passages.

## Sequential chapter ledger

| Chapter | Title | Status | Outcome |
| --- | --- | --- | --- |
| 1 | What Is Design and Architecture? | **Reviewed** | 0 new, 0 enriched; architectural goals and change-cost outcomes are not independent code-local diagnoses |
| 2 | A Tale of Two Values | **Reviewed** | 0 new, 0 enriched; behavior versus changeability is a prioritization argument, not a separately detectable defect |
| 3–6 | Programming paradigms | Pending | Inspect separately, chapters 3, 4, 5 and 6 |
| 7–11 | SOLID principles | Pending | Inspect separately |
| 12–14 | Component principles | Pending | Inspect separately |
| 15–29 | Architecture | Pending | Inspect separately |
| 30–34 | Details and case studies | Pending | Inspect separately |
| Appendix A | Architecture Archaeology | Pending | Inspect after the numbered chapters |

### Chapter 1 — What Is Design and Architecture? (printed pp. 1–8)

**Main argument:** software architecture and lower-level design together determine how expensive continued development becomes. The anonymous case study illustrates how delivery effort can grow as the system accumulates structural problems. The author also warns that deferring cleanup and expecting a complete rewrite to solve everything can be misleading.

**Reviewed candidates:**

- **Change cost increases across releases.** A useful project diagnostic only when supported by change history, but *not* its own identifiable root-cause code defect. Inspect concrete architectural mechanisms in later chapters rather than issuing a generic 'architecture is bad' signal.
- **Deferred cleanup / rewriting from scratch.** This is about engineering behavior and strategic risk, not sufficiently precise static code evidence for a new Iron Bro signal.
- **TDD case-study productivity comparison.** One reported experiment is not an actionable signal for a specific codebase, nor proof of a universal development-speed guarantee.

**Decision:** no new records and no publication-only edits. Existing code-quality and architecture signals already address concrete instances of high coupling and change friction, but this introductory chapter adds no narrow diagnostic mechanism that warrants a new claim in one of those records.

### Chapter 2 — A Tale of Two Values (printed pp. 9–12)

**Main argument:** software provides both behavior and changeability; an apparently working system can lose value when modifying it becomes prohibitively costly. The distinction between urgent feature delivery and important structural work is an organizational prioritization concern.

**Reviewed candidates:**

- **Features are delivered while structural flexibility declines.** Not a code-local failure mode by itself; an agent must trace the specific high-coupling, wrong-boundary, or volatile-dependency mechanism before recommending an implementation change.
- **Hard-to-change architecture despite correct present behavior.** An architectural quality symptom that must be decomposed into precise causes; do not introduce another broad umbrella signal.

**Decision:** no new records and no publication-only edits. Revisit this motivation when subsequent chapters yield demonstrable module, component, and dependency evidence.

## Next chapter

Chapter 3 — *Paradigm Overview* (printed pp. 13–16). Continue in book order, updating this ledger and existing signal documents with source-verified findings.
