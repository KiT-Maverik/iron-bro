# Secure by Design (2019) — sequential Iron Bro signal analysis

## Bibliography and scope

- **Book:** Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, *Secure by Design*, Manning Publications, **2019**, ISBN **9781617294358**.
- **Source read:** complete user-provided 400-page publisher PDF. The printed page numbers below are the book's page labels, not zero-based PDF positions (the beginning of Chapter 1, printed p. 3, is PDF page 34).
- **Publisher reference:** https://www.manning.com/books/secure-by-design
- **Repository baseline:** `master` (the GitHub default `main` contains an older and incompatible `antipatterns/` snapshot). Branch `signals/secure-by-design`, one draft [PR #67](https://github.com/KiT-Maverik/iron-bro/pull/67) for the entire book.
- **Method:** inspect every chapter in sequential five-chapter batches. Require a recognizable, inspectable engineering decision with causal mechanism, repository evidence, context gate, consequences and remediation. Compare by underlying problem, not terminology; only add new IDs when canonical signals cannot diagnose the distinct issue. Each resulting new/enriched/published-only entry must link this book in structured YAML `supportingPublications`.
- **Important limits:** the source is from 2019; no universal rule to avoid all primitives, require read-once wrappers, split every domain into microservices, or implement a separate XML lexical parser. The cited book supports the mechanisms described below but is not evidence of defects in any particular repository.

## Complete numbered table of contents and progress

| Chapter | Book's title | Printed pages | Batch | Status / outcome |
| --- | --- | --- | --- | --- |
| 1 | Why design matters for security | 3–30 | 1 | **Analyzed** — new SBD-SE-001; SE-002, REL-004 enriched; SE-014 publication-only |
| 2 | Intermission: The anti-Hamlet | 31–46 | 1 | **Analyzed** — TY-009 and TY-006 enriched |
| 3 | Core concepts of Domain-Driven Design | 49–86 | 1 | **Analyzed** — new SBD-AR-001; APSD-003 enriched |
| 4 | Code constructs promoting security | 87–112 | 1 | **Analyzed** — SE-002, TY-006, APSD-003 enriched; corroborates SBD-SE-001 |
| 5 | Domain primitives | 113–136 | 1 | **Analyzed** — new SBD-SE-002; TY-009, SE-004, SE-002, AR-005 enriched |
| 6 | Ensuring integrity of state | 137–163 | 2 | Pending |
| 7 | Reducing complexity of state | 164–188 | 2 | Pending |
| 8 | Leveraging your delivery pipeline for security | 189–222 | 2 | Pending |
| 9 | Handling failures securely | 223–250 | 2 | Pending |
| 10 | Benefits of cloud thinking | 251–277 | 2 | Pending |
| 11 | Intermission: An insurance policy for free | 278–292 | 3 | Pending |
| 12 | Guidance in legacy code | 295–321 | 3 | Pending |
| 13 | Guidance on microservices | 322–342 | 3 | Pending |
| 14 | A final word: Don’t forget about security! | 343–360 | 3 | Pending |

The unnumbered front matter, brief contents, table of contents, and appendices/index were screened for bibliography and navigation; they are not extra numbered chapters. **Overall numbered coverage: 5/14 (35.7%).** Next batch: Chapters 6–10. Do not infer the pending chapters' findings from their headings.

## Batch 1 — Chapters 1–5

**Changes committed:** **3 new** signals; **7 existing** signals substantively enriched; **1 existing** signal given **Supporting Publications only**. The same signal may be supported by multiple chapters; counts are unique *files*, not source occurrences. Newly created signals were not counted again as “enriched.” No signal asserts a verified vulnerability in Iron Bro itself.

### Chapter 1 — Security as an invariant across paths; XML resource amplification (pp. 3–30)

- **Existing SE-014 — Missing Object-Level Authorization (publication-only):** the photo-storage example in §1.1.2 (pp. 6–8) illustrates why a login page does not protect an image accessible by its direct URL. Existing SE-014 already prescribes object/operation authorization on every effective access path; no duplicated new ID.
- **Existing SE-002 — Unvalidated Trust Boundary Inputs (enriched):** §§1.4–1.5 distinguish business-valid data and arbitrary strings, while warning that a restricted username type **does not replace** context-appropriate output encoding.
- **New SBD-SE-001 — Untrusted XML Entity Expansion Without Effective Resource Boundaries:** §1.5 (pp. 21–29) supplies the code-level internal entity amplification, parser configuration, controlled negative test, runtime limits, and *aggregate* concurrency isolation mechanism. Distinct from generic unvalidated input (SE-002), because a small syntactically valid XML document may cause unbounded expansion even when input byte limits exist. Do not conflate the internal expansion DoS with external entity file access (XXE).
- **Existing REL-004 — Independent Critical Workloads Share an Unprotected Failure Domain (enriched):** §1.5.6 explains why a limit on each parser worker does not bound the total load of concurrent parsers sharing resources.

### Chapter 2 — Shallow modeling and the “anti-Hamlet” case (pp. 31–46)

- **Existing TY-009 — Primitive Obsession (enriched):** the unrestricted integer quantity and same-typed positional arguments (§§2.2–2.3, pp. 40–45) provide concrete diagnostic evidence of semantically interchangeable values and missing domain-specific type boundaries.
- **Existing TY-006 — Invalid States Representable (enriched):** an order accepting negative quantity can violate real business invariants despite passing syntactic/type checks. Distinguish this **invalid value/state** risk from TY-009's **wrong-semantic-value interchange**; avoid reporting both IDs for one root flaw.
- **Rejected standalone:** “negative book purchase bug” is a one-off manifestation, not a separate signal. The reported billing/inventory inconsistency is a consequence of missing domain constraints, not enough to introduce a second generic multi-system bug-report record.

### Chapter 3 — DDD models, aggregates and bounded contexts (pp. 49–86)

- **New SBD-AR-001 — Shared Domain Model Conflates Different Bounded-Context Semantics:** §§3.3–3.4 (pp. 77–85) provide the Shipping vs. Finance `Order` example, where price and reserved amount have different semantic responsibilities. A shared contract allows an otherwise legitimate Shipping change to violate Finance invariants. This is **not** AR-015 (two independently maintained copies of the same fact); it is a *single shared model that incorrectly conflates different facts*.
- **Existing APSD-003 — Mutable Internal Representation Escapes Its Owner (enriched):** §3.2 discusses value objects and aggregate invariants; the supporting immutability discussion in Chapter 4 reinforces the need to inspect mutable nested references and ownership. Distinguish from the legitimate use of mutable entities and intentionally shared ownership.
- **Not a standalone signal:** merely lacking a `BoundedContext` class, an aggregate-root pattern, a uniform ubiquitous language across departments, or a context map is not evidence of a defect. The book explicitly allows context-dependent domain definitions.

### Chapter 4 — Immutability, fail fast and validation order (pp. 87–112)

- **Existing APSD-003 (enriched):** §4.1 (pp. 88–94) shows how immutable representations reduce integrity/concurrency hazards. Diagnose a **live mutable alias** that bypasses a real owner; do not demand immutability of all entities.
- **Existing TY-006 (enriched):** §4.2 (pp. 95–101) clarifies construction preconditions and upholding invariants. A raw type does not prove invalidity when an authoritative constructor/schema prevents forbidden states.
- **Existing SE-002 (enriched):** §4.3 (pp. 102–111) gives the origin, size, lexical, syntax, semantics model. Cheap checks should normally protect expensive processing, but streaming parsers can combine phases; this is not an obligation to validate every request five separate times.
- **New SBD-SE-001 also corroborated:** §4.3.3 revisits XML content and entity processing; the new signal owns the *resource-amplification mechanism*, whereas SE-002 owns general trust-boundary requirements.

### Chapter 5 — Strict domain values and exposure of sensitive values (pp. 113–136)

- **Existing TY-009 / SE-002 (enriched):** §5.1 and §5.3 demonstrate validated domain primitives for `Quantity`, `ISBN`, and internal addresses; agents must verify actual business ranges, meanings and trust boundaries, not label every string a smell.
- **Existing AR-005 — Insufficient Functional Decomposition (enriched):** §5.3 (pp. 127–132) offers an `Order.addItem` example mixing ISBN checks, inventory, state policy and mutation while accidentally omitting quantity checks; splitting canonical value validation from entity operations can be warranted when it prevents real missed checks.
- **Existing SE-004 — Sensitive Diagnostic Output (enriched):** §5.2 (pp. 121–126) uses read-once/redacted objects to reveal accidental credential logging, exception interpolation and access; the wrapper is an option, not mandatory advice.
- **New SBD-SE-002 — Sensitive Domain Values Persisted by Unintended Generic Serialization:** §5.2.2 (pp. 125–126) explains how adding an SSN to a web-session object can make a server's framework-managed session persistence write it unexpectedly. Distinct from SE-004's *diagnostic leak* and SE-013's *public response overexposure*: the new finding requires an unintended session/cache/persistence serialization boundary.
- **Rejected standalone:** runtime taint analysis (§5.4, pp. 133–135) is a possible research/verification technique, not itself a code-level defect; the authors caution that runtime instrumentation has a substantial cost. Do not infer that absence of taint analysis is an antipattern.

## Candidate disposition and semantic-dedup audit

| Candidate family | Disposition | Rationale |
| --- | --- | --- |
| XML recursive internal-entity expansion amplified beyond resource budget | **New SBD-SE-001** | Distinct resource amplification path with parser-feature and concurrency checks |
| Shared model with conflicting bounded-context semantics | **New SBD-AR-001** | Different meanings coupled into one source; not two sources of truth |
| Sensitive objects unexpectedly serialized into session/cache persistence | **New SBD-SE-002** | Data-retention boundary outside ordinary logging/API response scopes |
| Insecure direct image URL despite login | **SE-014, citation only** | Existing object-authorization criteria sufficient |
| Unrestricted integers/string values with consequential domain identity | **Enrich TY-009** | Exact canonical primitive semantics issue |
| Accepting domain-invalid quantity or other inconsistent states | **Enrich TY-006** | Canonical invariant / invalid-state mechanism |
| Missing input boundary constraints / inappropriate validation staging | **Enrich SE-002** | Canonical trust boundary; resource-specific XML mechanism separated |
| Unsafe mutable alias into owner-controlled representation | **Enrich APSD-003** | Canonical ownership / escaped mutability mechanism |
| Sensitive value exposed by log/exception/formatting | **Enrich SE-004** | Diagnostic exposure is distinct from incidental persistence |
| Shared parser capacity exhausts other critical workloads | **Enrich REL-004** | Canonical workload bulkhead / resource budget issue |
| Mixed independent work and repeated field validation in entity | **Enrich AR-005** | Canonical responsibility split; do not split for method size alone |
| “Every domain value must be a wrapper or domain primitive” | **Rejected as universal rule** | Context and actual misuse, not syntax/number of classes, govern diagnosis |
| “All objects/entities must be immutable” | **Rejected as universal rule** | Mutable entities/aggregates are legitimate; safeguard invariants |
| “Always run a second lexical parser before XML parsing” | **Rejected** | Book allows streaming/interleaved guards; parser security and budgets are decisive |
| “All secret values must be read-once” | **Rejected** | Pattern may interfere with legitimate repeated use; safe lifetime and exposure contract matters |
| “Security as a concern, not a feature” | **Rejected as independent signal** | Useful engineering framing but no uniquely inspectable repository defect |
| “Absence of taint-analysis tooling is a defect” | **Rejected** | Tooling/methodology suggestion; not a code-level causal mechanism |
| Generic money-as-float statement | **Deferred to Chapter 12** | Book provides later dedicated discussion; avoid premature duplicate of CC-015/API-031 |

## Modified-file inventory after batch 1

| Change type | Canonical file |
| --- | --- |
| New | `signals/security/SBD-SE-001.md` |
| New | `signals/architecture/SBD-AR-001.md` |
| New | `signals/security/SBD-SE-002.md` |
| Enriched + cited | `signals/types/TY-009.md` |
| Enriched + cited | `signals/types/TY-006.md` |
| Enriched + cited | `signals/security/SE-002.md` |
| Enriched + cited | `signals/security/SE-004.md` |
| Enriched + cited | `signals/philosophy-software-design/APSD-003.md` |
| Enriched + cited | `signals/reliability/REL-004.md` |
| Enriched + cited | `signals/architecture/AR-005.md` |
| Supporting Publications only | `signals/security/SE-014.md` |

### Source and integration caveats

- **Source citation:** this is an original analytical summary; no original book pages/figures or substantial quotations are committed. All new and amended signal records cite the actual book and relevant chapters using the existing structured publication field.
- **False-positive sensitivity:** allow frameworks' verified built-in validation, parser protections, role authorization, correct shared models and protected secret storage to satisfy the requirement. No presumption that an uploaded book alone proves a repo bug.
- **Catalog reconciliation:** reviewed the current knowledge contract, canonical taxonomy, targeted catalog records on `master`, and related long-form source audits; the repository also contains evolving draft content PRs. Before final merge, recheck new signals for semantic collision with simultaneously merged or independently active branches and resolve related citations without duplication.
- **Validation:** verify YAML source attribution, unique IDs, recognized category values, required sections and URL references; run or document available repository checks before closing the entire book. This analysis is not a claim that all CI checks have passed yet.

## Next actions

1. **Stop after batch 1**; on user `go`, analyze Chapters **6–10** in the existing PR and update this ledger.
2. After the final (11–14) batch, review every chapter's source-to-signal mapping, source attribution, duplicate suppression, metadata and CI before asking for merge approval. PR remains draft until all of that is complete.
