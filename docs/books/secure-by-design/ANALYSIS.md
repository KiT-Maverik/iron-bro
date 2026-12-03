# Secure by Design (2019) — sequential Iron Bro signal analysis

## Bibliography and scope

- **Book:** Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, _Secure by Design_, Manning Publications, **2019**, ISBN **9781617294358**.
- **Source read:** complete user-provided 400-page publisher PDF. The printed page numbers below are the book's page labels, not zero-based PDF positions (the beginning of Chapter 1, printed p. 3, is PDF page 34).
- **Publisher reference:** https://www.manning.com/books/secure-by-design
- **Repository baseline:** `master` (the GitHub default `main` contains an older and incompatible `antipatterns/` snapshot). Branch `signals/secure-by-design`, one draft [PR #67](https://github.com/KiT-Maverik/iron-bro/pull/67) for the entire book.
- **Method:** inspect every chapter in sequential five-chapter batches. Require a recognizable, inspectable engineering decision with causal mechanism, repository evidence, context gate, consequences and remediation. Compare by underlying problem, not terminology; only add new IDs when canonical signals cannot diagnose the distinct issue. Each resulting new/enriched/published-only entry must link this book in structured YAML `supportingPublications`.
- **Important limits:** the source is from 2019; no universal rule to avoid all primitives, require read-once wrappers, split every domain into microservices, or implement a separate XML lexical parser. The cited book supports the mechanisms described below but is not evidence of defects in any particular repository.

## Complete numbered table of contents and progress

| Chapter | Book's title                                   | Printed pages | Batch | Status / outcome                                                                                                                  |
| ------- | ---------------------------------------------- | ------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1       | Why design matters for security                | 3–30          | 1     | **Analyzed** — new SBD-SE-001; SE-002, REL-004 enriched; SE-014 publication-only                                                  |
| 2       | Intermission: The anti-Hamlet                  | 31–46         | 1     | **Analyzed** — TY-009 and TY-006 enriched                                                                                         |
| 3       | Core concepts of Domain-Driven Design          | 49–86         | 1     | **Analyzed** — new SBD-AR-001; APSD-003 enriched                                                                                  |
| 4       | Code constructs promoting security             | 87–112        | 1     | **Analyzed** — SE-002, TY-006, APSD-003 enriched; corroborates SBD-SE-001                                                         |
| 5       | Domain primitives                              | 113–136       | 1     | **Analyzed** — new SBD-SE-002; TY-009, SE-004, SE-002, AR-005 enriched                                                            |
| 6       | Ensuring integrity of state                    | 137–163       | 2     | **Analyzed** — TY-006 and APSD-003 enriched; API-028 additionally cited and enriched                                              |
| 7       | Reducing complexity of state                   | 164–188       | 2     | **Analyzed** — TY-006, APSD-003, API-028 enriched; no unnecessary standalone state-relay signal                                   |
| 8       | Leveraging your delivery pipeline for security | 189–222       | 2     | **Analyzed** — new SBD-SE-003; TE-017, SE-016, RI-OB-005 enriched; SE-019, TE-024 cited                                           |
| 9       | Handling failures securely                     | 223–250       | 2     | **Analyzed** — TY-008, SE-002, SE-004, SE-017 enriched; REL-004, REL-007, BE-005 cited                                            |
| 10      | Benefits of cloud thinking                     | 251–277       | 2     | **Analyzed** — new SBD-SE-004 and SBD-OB-001; SE-008, REL-019 cited                                                               |
| 11      | Intermission: An insurance policy for free     | 278–292       | 3     | **Analyzed** — SBD-AR-001 broadened; API-013, SE-022 enriched                                                                     |
| 12      | Guidance in legacy code                        | 295–321       | 3     | **Analyzed** — new SBD-SE-005; AR-009, AR-015, TY-007, TY-009, CC-015 enriched; TY-006, API-031 cited                             |
| 13      | Guidance on microservices                      | 322–342       | 3     | **Analyzed** — new SBD-SE-006; SBD-AR-001, API-010, API-028, SE-004, SE-014, RI-OB-004, SBD-OB-001 enriched; SE-013, SE-002 cited |
| 14      | A final word: Don’t forget about security!     | 343–359       | 3     | **Analyzed** — DE-002 and TE-017 enriched; remaining themes process/methodology rather than standalone code signals               |

The unnumbered front matter, brief contents, table of contents, and appendices/index were screened for bibliography and navigation; they are not extra numbered chapters. **Overall numbered coverage: 14/14 (100%).** All numbered chapters inspected. Final PR checks and cross-branch integration are tracked below. Do not infer the pending chapters' findings from their headings.

## Batch 1 — Chapters 1–5

**Changes committed:** **3 new** signals; **7 existing** signals substantively enriched; **1 existing** signal given **Supporting Publications only**. The same signal may be supported by multiple chapters; counts are unique _files_, not source occurrences. Newly created signals were not counted again as “enriched.” No signal asserts a verified vulnerability in Iron Bro itself.

### Chapter 1 — Security as an invariant across paths; XML resource amplification (pp. 3–30)

- **Existing SE-014 — Missing Object-Level Authorization (publication-only):** the photo-storage example in §1.1.2 (pp. 6–8) illustrates why a login page does not protect an image accessible by its direct URL. Existing SE-014 already prescribes object/operation authorization on every effective access path; no duplicated new ID.
- **Existing SE-002 — Unvalidated Trust Boundary Inputs (enriched):** §§1.4–1.5 distinguish business-valid data and arbitrary strings, while warning that a restricted username type **does not replace** context-appropriate output encoding.
- **New SBD-SE-001 — Untrusted XML Entity Expansion Without Effective Resource Boundaries:** §1.5 (pp. 21–29) supplies the code-level internal entity amplification, parser configuration, controlled negative test, runtime limits, and _aggregate_ concurrency isolation mechanism. Distinct from generic unvalidated input (SE-002), because a small syntactically valid XML document may cause unbounded expansion even when input byte limits exist. Do not conflate the internal expansion DoS with external entity file access (XXE).
- **Existing REL-004 — Independent Critical Workloads Share an Unprotected Failure Domain (enriched):** §1.5.6 explains why a limit on each parser worker does not bound the total load of concurrent parsers sharing resources.

### Chapter 2 — Shallow modeling and the “anti-Hamlet” case (pp. 31–46)

- **Existing TY-009 — Primitive Obsession (enriched):** the unrestricted integer quantity and same-typed positional arguments (§§2.2–2.3, pp. 40–45) provide concrete diagnostic evidence of semantically interchangeable values and missing domain-specific type boundaries.
- **Existing TY-006 — Invalid States Representable (enriched):** an order accepting negative quantity can violate real business invariants despite passing syntactic/type checks. Distinguish this **invalid value/state** risk from TY-009's **wrong-semantic-value interchange**; avoid reporting both IDs for one root flaw.
- **Rejected standalone:** “negative book purchase bug” is a one-off manifestation, not a separate signal. The reported billing/inventory inconsistency is a consequence of missing domain constraints, not enough to introduce a second generic multi-system bug-report record.

### Chapter 3 — DDD models, aggregates and bounded contexts (pp. 49–86)

- **New SBD-AR-001 — Shared Domain Model Conflates Different Bounded-Context Semantics:** §§3.3–3.4 (pp. 77–85) provide the Shipping vs. Finance `Order` example, where price and reserved amount have different semantic responsibilities. A shared contract allows an otherwise legitimate Shipping change to violate Finance invariants. This is **not** AR-015 (two independently maintained copies of the same fact); it is a _single shared model that incorrectly conflates different facts_.
- **Existing APSD-003 — Mutable Internal Representation Escapes Its Owner (enriched):** §3.2 discusses value objects and aggregate invariants; the supporting immutability discussion in Chapter 4 reinforces the need to inspect mutable nested references and ownership. Distinguish from the legitimate use of mutable entities and intentionally shared ownership.
- **Not a standalone signal:** merely lacking a `BoundedContext` class, an aggregate-root pattern, a uniform ubiquitous language across departments, or a context map is not evidence of a defect. The book explicitly allows context-dependent domain definitions.

### Chapter 4 — Immutability, fail fast and validation order (pp. 87–112)

- **Existing APSD-003 (enriched):** §4.1 (pp. 88–94) shows how immutable representations reduce integrity/concurrency hazards. Diagnose a **live mutable alias** that bypasses a real owner; do not demand immutability of all entities.
- **Existing TY-006 (enriched):** §4.2 (pp. 95–101) clarifies construction preconditions and upholding invariants. A raw type does not prove invalidity when an authoritative constructor/schema prevents forbidden states.
- **Existing SE-002 (enriched):** §4.3 (pp. 102–111) gives the origin, size, lexical, syntax, semantics model. Cheap checks should normally protect expensive processing, but streaming parsers can combine phases; this is not an obligation to validate every request five separate times.
- **New SBD-SE-001 also corroborated:** §4.3.3 revisits XML content and entity processing; the new signal owns the _resource-amplification mechanism_, whereas SE-002 owns general trust-boundary requirements.

### Chapter 5 — Strict domain values and exposure of sensitive values (pp. 113–136)

- **Existing TY-009 / SE-002 (enriched):** §5.1 and §5.3 demonstrate validated domain primitives for `Quantity`, `ISBN`, and internal addresses; agents must verify actual business ranges, meanings and trust boundaries, not label every string a smell.
- **Existing AR-005 — Insufficient Functional Decomposition (enriched):** §5.3 (pp. 127–132) offers an `Order.addItem` example mixing ISBN checks, inventory, state policy and mutation while accidentally omitting quantity checks; splitting canonical value validation from entity operations can be warranted when it prevents real missed checks.
- **Existing SE-004 — Sensitive Diagnostic Output (enriched):** §5.2 (pp. 121–126) uses read-once/redacted objects to reveal accidental credential logging, exception interpolation and access; the wrapper is an option, not mandatory advice.
- **New SBD-SE-002 — Sensitive Domain Values Persisted by Unintended Generic Serialization:** §5.2.2 (pp. 125–126) explains how adding an SSN to a web-session object can make a server's framework-managed session persistence write it unexpectedly. Distinct from SE-004's _diagnostic leak_ and SE-013's _public response overexposure_: the new finding requires an unintended session/cache/persistence serialization boundary.
- **Rejected standalone:** runtime taint analysis (§5.4, pp. 133–135) is a possible research/verification technique, not itself a code-level defect; the authors caution that runtime instrumentation has a substantial cost. Do not infer that absence of taint analysis is an antipattern.

## Candidate disposition and semantic-dedup audit

| Candidate family                                                         | Disposition                        | Rationale                                                                                       |
| ------------------------------------------------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| XML recursive internal-entity expansion amplified beyond resource budget | **New SBD-SE-001**                 | Distinct resource amplification path with parser-feature and concurrency checks                 |
| Shared model with conflicting bounded-context semantics                  | **New SBD-AR-001**                 | Different meanings coupled into one source; not two sources of truth                            |
| Sensitive objects unexpectedly serialized into session/cache persistence | **New SBD-SE-002**                 | Data-retention boundary outside ordinary logging/API response scopes                            |
| Insecure direct image URL despite login                                  | **SE-014, citation only**          | Existing object-authorization criteria sufficient                                               |
| Unrestricted integers/string values with consequential domain identity   | **Enrich TY-009**                  | Exact canonical primitive semantics issue                                                       |
| Accepting domain-invalid quantity or other inconsistent states           | **Enrich TY-006**                  | Canonical invariant / invalid-state mechanism                                                   |
| Missing input boundary constraints / inappropriate validation staging    | **Enrich SE-002**                  | Canonical trust boundary; resource-specific XML mechanism separated                             |
| Unsafe mutable alias into owner-controlled representation                | **Enrich APSD-003**                | Canonical ownership / escaped mutability mechanism                                              |
| Sensitive value exposed by log/exception/formatting                      | **Enrich SE-004**                  | Diagnostic exposure is distinct from incidental persistence                                     |
| Shared parser capacity exhausts other critical workloads                 | **Enrich REL-004**                 | Canonical workload bulkhead / resource budget issue                                             |
| Mixed independent work and repeated field validation in entity           | **Enrich AR-005**                  | Canonical responsibility split; do not split for method size alone                              |
| “Every domain value must be a wrapper or domain primitive”               | **Rejected as universal rule**     | Context and actual misuse, not syntax/number of classes, govern diagnosis                       |
| “All objects/entities must be immutable”                                 | **Rejected as universal rule**     | Mutable entities/aggregates are legitimate; safeguard invariants                                |
| “Always run a second lexical parser before XML parsing”                  | **Rejected**                       | Book allows streaming/interleaved guards; parser security and budgets are decisive              |
| “All secret values must be read-once”                                    | **Rejected**                       | Pattern may interfere with legitimate repeated use; safe lifetime and exposure contract matters |
| “Security as a concern, not a feature”                                   | **Rejected as independent signal** | Useful engineering framing but no uniquely inspectable repository defect                        |
| “Absence of taint-analysis tooling is a defect”                          | **Rejected**                       | Tooling/methodology suggestion; not a code-level causal mechanism                               |
| Generic money-as-float statement                                         | **Deferred to Chapter 12**         | Book provides later dedicated discussion; avoid premature duplicate of CC-015/API-031           |

## Modified-file inventory after batch 1

| Change type                  | Canonical file                                   |
| ---------------------------- | ------------------------------------------------ |
| New                          | `signals/security/SBD-SE-001.md`                 |
| New                          | `signals/architecture/SBD-AR-001.md`             |
| New                          | `signals/security/SBD-SE-002.md`                 |
| Enriched + cited             | `signals/types/TY-009.md`                        |
| Enriched + cited             | `signals/types/TY-006.md`                        |
| Enriched + cited             | `signals/security/SE-002.md`                     |
| Enriched + cited             | `signals/security/SE-004.md`                     |
| Enriched + cited             | `signals/philosophy-software-design/APSD-003.md` |
| Enriched + cited             | `signals/reliability/REL-004.md`                 |
| Enriched + cited             | `signals/architecture/AR-005.md`                 |
| Supporting Publications only | `signals/security/SE-014.md`                     |

### Source and integration caveats

- **Source citation:** this is an original analytical summary; no original book pages/figures or substantial quotations are committed. All new and amended signal records cite the actual book and relevant chapters using the existing structured publication field.
- **False-positive sensitivity:** allow frameworks' verified built-in validation, parser protections, role authorization, correct shared models and protected secret storage to satisfy the requirement. No presumption that an uploaded book alone proves a repo bug.
- **Catalog reconciliation:** reviewed the current knowledge contract, canonical taxonomy, targeted catalog records on `master`, and related long-form source audits; the repository also contains evolving draft content PRs. Before final merge, recheck new signals for semantic collision with simultaneously merged or independently active branches and resolve related citations without duplication.
- **Validation:** verify YAML source attribution, unique IDs, recognized category values, required sections and URL references; run or document available repository checks before closing the entire book. This analysis is not a claim that all CI checks have passed yet.

## Batch 2 — Chapters 6–10

**Committed on this branch:** **3 new** signals; **10 existing** signals substantively enriched; **7 existing** signals given _Supporting Publications only_ in this batch. Count each file once per batch even when multiple chapters support it. `REL-004` was already substantively enriched in batch 1, but was **citation-only** in batch 2; avoid double-counting it as a new enriched record across the whole book.

The authored PDF covers Chapter 6 on printed pp. 137–163, Chapter 7 on pp. 164–188, Chapter 8 on pp. 189–222, Chapter 9 on pp. 223–250, and Chapter 10 on pp. 251–277. Diagrams and listings in the PDF were checked for the feature-toggle exposure example (Chapter 8), local versus managed logging (Chapter 10), and administrative interfaces (Chapter 10). The review extracts principles rather than transcribing source listings.

### Chapter 6 — Ensuring integrity of state (pp. 137–163)

- **TY-006 (enriched, §§6.2–6.3):** an ownerless bank account, partially initialized entities exposed via no-argument constructor + setters, and entity invariants checked too late illustrate the same _invalid-state reachability_ concern. Inspect both construction and mutation paths. The book also discusses builder and ORM alternatives; neither a no-argument constructor nor a framework-hydrated object is inherently defective when a controlled construction/validation boundary prevents invalid exposure.
- **APSD-003 (enriched, §6.3):** unrestricted setters, live references to nested mutable objects and collections returned from entities allow state changes around aggregate constraints. Immutable top-level fields or shallow collection wrappers alone may fail to prevent mutation through aliases.
- **API-028 (enriched, §6.3):** an externally reachable generic setter or state update can bypass domain preconditions; the narrower lifecycle-state transition issue remains canonical here rather than a new book-specific “bad setter” signal.
- **Rejected independent IDs:** mandatory constructor arguments as a universal rule; all setters prohibited; every ORM entity must be separated from persistence; all aggregates must use builders. All are implementation techniques with legitimate alternatives, not distinct defects without a demonstrated invariant violation.

### Chapter 7 — Reducing complexity of state (pp. 164–188)

- **TY-006 and API-028 (enriched, §§7.1–7.2, 7.4):** state-dependent business rules and forbidden lifecycle transitions are more useful diagnostic targets than a mandate to implement the State pattern. Inspect action legality before/after meaningful events, such as payment or shipping, including cross-field constraints.
- **APSD-003 (enriched, §§7.1, 7.3):** the book's partially immutable entities and read-only snapshots illustrate how external mutation can bypass ownership. No standalone finding for the use of in-memory caches, snapshotting or mutable domain entities; compare their declared concurrency and access contracts.
- **Rejected standalone “too many states”:** §7.4 describes an entity-relay pattern suitable for mostly one-way phases and few transition points. A large state graph is not itself a defect; the actionable finding requires a missed transition or damaging state-policy complexity. The author's numerical threshold is a design heuristic, not an industry-wide signal criterion.
- **Deferred to later books / not attributed here:** no automatic inference of a race condition or lost update merely because snapshots are used; such claims require actual concurrency/consistency evidence not established by this chapter's examples.

### Chapter 8 — Leveraging your delivery pipeline for security (pp. 189–222)

- **TE-017 (enriched, §§8.2–8.2.4):** test the _actual domain_ input rules through valid, boundary, and invalid cases. The book's constrained hospital email address demonstrates why validators must use domain requirements, not a generic RFC alone; a valid fixture with one altered invalid attribute is better evidence than a mixed-invalid sample.
- **New SBD-SE-003 (from §8.3, pp. 201–210):** production security-relevant feature flags can unexpectedly expose unfinished functionality when effective deployment values and interactions aren't verified. The book's case study uses a merged configuration that turns on a public API before authorization is finished. New signal focuses on production flag verification and security-relevant combinations, not just default values or operation authorization.
- **RI-OB-005 (enriched, §8.3.5):** meaningful production feature-toggle changes need an inspectable active state and attributed change trail when the threat model requires them. Provider-native audit controls can satisfy this.
- **SE-016 (enriched, §8.6):** validate _actual_ security-relevant configuration and defaults in representative deployment assembly, not only an example file. Alternative validation mechanisms may be equally effective.
- **SE-019 and TE-024 (Supporting Publications only):** the §8.3.1 case corroborates the already-defined function-level authorization failure; §8.6 supports representative production composition/configuration verification. Each is an existing mechanism; no new ID.
- **Rejected universal requirements:** test every feature-flag combination in every project or forbid feature toggles; insist all security tests run in every tiny draft commit; insist on one pipeline design or a fixed coverage threshold. Risk, impossible flag combinations, cost and deployment controls must be considered.

### Chapter 9 — Handling failures securely (pp. 223–250)

- **TY-008 (enriched, §9.1):** mixing expected business errors and infrastructure failures into `IllegalStateException`, then branching on exception message text, is a real unstructured-error contract; classify failures via stable codes or typed results where callers need different behavior.
- **SE-004 (enriched, §9.1.3):** account/customer information embedded in technical exception payloads may propagate to generic logging handlers. The occurrence and effect depend on the actual handler/access policy; avoiding raw payloads is safer than relying on broadly readable logs.
- **SE-017 (enriched, §§9.1–9.4):** public stack traces, reflected raw input in validation errors, and exception payloads may expose sensitive data or feed downstream injection; verify output context and effective encoding, not just string matching.
- **SE-002 (enriched, §9.4.1):** lossy repair before validation can modify input semantics or turn a forbidden representation into another active representation. The book's example strips angle brackets and leaves an encoded script representation; validate the actual processing and rendering chain. Legitimate explicitly specified canonicalization is not forbidden.
- **REL-007, BE-005, REL-004 (Supporting Publications only, §9.3):** the circuit-breaker, timeout and bulkhead descriptions corroborate already-existing resilience mechanisms; do not introduce duplicate “missing circuit breaker”, “missing timeout”, or “missing bulkhead” signals.
- **Rejected universal requirements:** all business failures must use return results rather than exceptions; every API needs circuit breakers or a global handler; any error message with input is automatically XSS. The book presents choices and contexts; signal evidence must identify a real contract or data-exposure hazard.

### Chapter 10 — Benefits of cloud thinking (pp. 251–277)

- **New SBD-SE-004 (§10.5, pp. 266–269):** recurring maintenance implemented as unversioned, highly privileged SQL or shell fragments can bypass evolved business invariants and change data with excessive rights. Distinct from general missing authorization (SE-019) or multiple sources of truth (AR-015) when the operational write path itself is uncontrolled.
- **New SBD-OB-001 (§10.4, pp. 261–266):** losing the only copy of a business/security audit log on an ephemeral instance violates a real durability/traceability requirement. Distinct from missing event emission (RI-OB-005) and sensitive log contents (SE-004). Local files may be fine when a verified collector or persistent storage provides the needed guarantee.
- **SE-008 (Supporting Publications only, §10.2.2):** storing live credentials in tracked resources is already covered by Committed Secrets. Environment configuration is only one valid secret-injection approach; simply using an environment variable does not prove good protection.
- **REL-019 (Supporting Publications only, §10.3):** unnecessary instance-local conversational/workflow state can break failover/rolling replacement; the existing signal requires a _critical continuity contract_ and absent recovery, not a blanket ban on stateful applications.
- **Rejected or deferred:** mandating direct network logging for all events; banning all SSH/database admin consoles; using a fixed secret-rotation cadence of minutes or hours; compulsorily repaving all servers every few hours; requiring a particular cloud/PaaS/service discovery architecture. §§10.6–10.7 provide design strategies whose value depends on the deployment and threat model rather than distinct inspectable defects without stronger evidence.

### Batch 2 unique-file inventory

| Action                                  | Canonical signal(s)                                                                                      |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **New (3)**                             | `SBD-SE-003`, `SBD-SE-004`, `SBD-OB-001`                                                                 |
| **Substantively enriched + cited (10)** | `TY-006`, `APSD-003`, `API-028`, `TE-017`, `SE-016`, `SE-002`, `SE-004`, `TY-008`, `SE-017`, `RI-OB-005` |
| **Supporting Publications only (7)**    | `REL-007`, `REL-004`, `REL-019`, `SE-008`, `BE-005`, `SE-019`, `TE-024`                                  |

### Candidate overlap and disposition

- **New:** feature-toggle release-state verification is distinguishable from generic unsafe defaults and missing operation authorization; unversioned privileged maintenance is distinct from routine app code; ephemeral-only _existing_ audit records are distinct from missing event emission.
- **Mapped to canonical signals:** invalid construction, mutable aliases, forbidden transitions, missing negative tests, insecure deployment configuration, string-parsed error contracts, exposed errors, unsafe lossy normalization, sensitive logs, degraded dependency circuit breakers, missing timeouts, unisolated workloads, committed secrets, missing function authorization, unverified production assembly and lost critical workflow state.
- **Rejected as independent signals:** pattern-prescriptive immutable entities/builders/state objects, entity-count thresholds, every feature toggle/test combination, mandatory specific CI stage structure, all exceptions forbidden, centralized logging as a universal rule, all administrator shell access forbidden, fixed rotation and instance replacement periods. These are not reliably diagnosable without more specific causal and contextual evidence.

**Overall chapter coverage at the end of batch 2 was 10/14 (71.4%).** Batch 3 (Chapters 11–14) is documented below.

## Batch 3 — Chapters 11–14 (final)

**Source examined:** Chapters 11–14 in the user's complete PDF, printed pp. 278–359. The illustrations and tabular examples were cross-checked against the book's text: the bank giro status table on **printed p. 283 (PDF p. 314)**, context/event map on **pp. 288–291 (PDF pp. 319–322)**, identical but independent validation regexes in **§12.5, pp. 311–313**, monetary historical currency example on **pp. 318–320**, and mixed confidentiality categories in **Listing 13.6, p. 340 (PDF p. 371)**. No proprietary book pages were committed.

**Batch 3 outcome:** **2 new signal documents**, **14 existing signal documents substantively enriched**, **2 previously uncited existing documents receiving only Supporting Publications** (`API-031`, `SE-013`). Three prior-batch enriched records (`SE-002`, `TY-006`, and the new-in-this-PR `SBD-OB-001`) received additional chapter-specific attribution. Two newly authored signals from prior batches (`SBD-AR-001`, `SBD-OB-001`) were further enriched, not counted again as new or as existing documents. **All 14 numbered chapters of the book have now been examined.**

### Chapter 11 — Cross-context insurance payment failure (pp. 278–292)

- **SBD-AR-001 — Conflated Domain Semantics Across Context Boundaries (broadened and enriched):** the same-named `Payment` event has differing lifecycle meaning across the bank-giro, finance and insurance-policy contexts. A bank `Payment` means the transfer was _registered_, `Confirm` means money arrived, and `Bounce` may mean terminal failure (Table 11.1, printed p. 283). The event was passed on as a settled premium, prematurely issuing an insurance policy. The important general mechanism is **semantic equivalence assumed from labels or structural compatibility**, whether through a shared model or a direct event mapping.
- **API-013 — Asynchronous Operation Acknowledgement Mistaken for Completion (enriched):** the example supplies exact diagnostic checks for accepted vs settled vs failed asynchronous states and dependent irreversible effects. When an event's name has different context-specific meanings, prefer SBD-AR-001 for the primary finding.
- **SE-022 — Third-Party API Response Treated as Trusted Internal State (enriched):** a well-formed and authentic partner event may still be semantically unsuitable for a business decision. Verify the provider's documented transitions, not just schema validity.
- **Rejected separate signals:** “bank-giro payment bug,” “insurance renewal after unconfirmed bank transfer,” and “services must always coordinate” as independent IDs. They are a case-study manifestation or process advice, not three separate code-level failure mechanisms.
- **Important caution:** the book describes the insurance company anonymously and changes court-case details to prevent identification. Do not claim that any named real organization committed this failure.

### Chapter 12 — Legacy-code review, pp. 295–321

- **New SBD-SE-005 — Untrusted Input Can Forge or Corrupt Operational Log Records (§12.3.1, pp. 303–304):** untrusted IDs and text written into a logger can alter record boundaries or downstream parsing, enabling second-order log injection. Investigate the _effective_ serializer/collector and formatting/encoding/size constraints; writing a raw string through a safe structured logger is not automatically exploitable. This is distinct from SE-004's **confidentiality leak**.
- **TY-009 — Primitive Obsession (enriched, §§12.1–12.2, 12.8):** positional same-typed arguments (item ID vs quantity, shipping vs billing address) and domain values that omit crucial currency semantics provide practical diagnostic checks. A builder may improve call-site clarity without establishing value invariants.
- **TY-007 — Optionality Overuse (enriched, §12.4.3):** a final Order whose address is mandatory but typed `Optional<Address>` forces artificial defensive paths. Confirm whether the model instead represents a legitimate draft or staged lifecycle; no categorical ban on Optional.
- **AR-009 — Premature Abstraction (enriched, §12.5):** unrelated order-number and postal-code constraints happen to share the same regex; centralizing them in a single domain helper can tie independent rule changes together. This source supports distinguishing accidental textual similarity from genuine shared meaning.
- **AR-015 — Multiple Sources of Truth (enriched, §12.5):** two syntactically different checks can implement the _same_ postal-code business rule and drift. DRY is about the duplicate authoritative _knowledge_, not the duplicate _text_; neither same regexes nor different syntax alone proves duplication.
- **CC-015 — Imprecise Arithmetic in Monetary Calculations (enriched, §12.8):** an `Amount` without currency can add dollars and tolars, and reconstructing a historical purchase order's currency from the supplier's _current_ country may change it after currency migration. Correct currency semantics are independent of floating-point precision.
- **SE-004 — Sensitive Diagnostic Output (enriched, §12.3.2):** a reservation object logged through implicit `toString` may begin disclosing newly added personal data. Classify based on effective data sensitivity, not superficial log levels.
- **TE-017 — Missing Negative Path Coverage (enriched, §12.7):** invalid/extreme input and downstream timeout/failure checks remain necessary beyond successful and normal boundary tests; source does not prove an arbitrary input size must always be tested.
- **TY-006 — Invalid States Representable (publication reference expanded, §§12.4,12.6):** validation of a named domain value can still be too weak (e.g. only non-null when quantity requires a bounded range). Already covered.
- **API-031 — Financial Amount Representation Loses Exact Decimal Semantics (Supporting Publications only, §12.8):** the book discusses exact money and currency at the bank boundary. No new API currency signal needed without a separate boundary-specific mechanism.
- **Rejected standalone:** a universal requirement for wrappers around every string; forbidding all unchecked text from all log calls; banning all null checks; a mandatory big-bang migration; using the book's exact direct/discovery/new-API refactoring methods as independently discoverable defects.

### Chapter 13 — Microservices and security across services, pp. 322–342

- **New SBD-SE-006 — Cross-Service Data Correlation Creates Unprotected Sensitive Information (§13.3.2, pp. 331–332):** a location + timestamp + public license plate can reveal a person's whereabouts, or a room number becomes sensitive when linked to a guest. The _joined relationship_ needs correct authorization and retention even if the input fields are public individually. This is distinct from direct field-level disclosure in SE-013.
- **SBD-AR-001 (enriched, §13.2):** semantic translation at a bounded-context boundary is important during extraction from a monolith and when a service evolves. Detect failed translation, not simply absence of a “context map” document.
- **API-028 (enriched, §13.2.1):** generic `setCustomerActivated(true)` bypasses prerequisites of a signed agreement and confirmed payment; a domain-specific API can enforce the state machine. A generic setter is only defective when it truly allows invariant bypass.
- **API-010 (enriched, §13.2.3):** a versioned API may remain syntactically compatible while meaning changes; consumers must have an explicit supported transition when semantics shift.
- **SE-014 (enriched, §13.3.1):** multi-hop requests and asynchronous queues can lose original principal context. Verify downstream object authorization based on the real subject/delegation policy, without prescribing raw forwarding of a JWT across every hop.
- **SE-004 (enriched, §13.4.3):** mixed audit, behavior and error records must not leak sensitive audit content through broadly available views. The book favors separate logging streams, but equally enforceable category-level policy in shared storage remains a legitimate alternative.
- **RI-OB-004 (enriched, §13.4.2):** cross-service correlation also needs enough effective service/version/instance attribution to diagnose mixed-version rollouts and incident paths. OpenTelemetry-equivalent metadata can satisfy the requirement; no mandate to add a unique ID manually to every log call.
- **SBD-OB-001 (enriched, §13.4.3):** audit records sometimes require durable retention past instance or application retirement; verify event-category retention contracts independently of temporary operational logs.
- **SE-013 (Supporting Publications only, §13.2.1):** public microservice APIs should not expose internal domain entities in ways that violate actual read contracts. Existing field-level exposure signal covers this fully.
- **SE-002 (prior enriched signal, citation extended, §13.2.2):** context-boundary value translation/validation is already covered.
- **Considered, not made new:** log normalization changing audit integrity (§13.4.1) warrants a threat-model-specific review, but the book states that normalization itself is not automatically an unauthorized transformation; a blanket “logs must be cryptographically signed” signal would be weak. Likewise, microservices need not match one deployment pattern or require all original identity tokens forwarded unchanged.
- **Visual cross-check:** Figure 13.2 on printed p. 334 shows local structured logging before aggregation; Listing 13.6 on p. 340 contrasts sensitive audit records with generic behavior records. These support _preserving record meaning and access controls_, not a universal ban on any shared log backend.

### Chapter 14 — Security practice and response, pp. 343–359

- **DE-002 — Neglected Dependency Vulnerabilities (enriched, §14.2):** inventory and triage advisories across a large stack; verify actual affected deployed versions and exposure, not blindly fail every update or warning.
- **TE-017 (enriched, §14.3):** convert meaningful penetration-test weaknesses into corresponding regression coverage, especially for business-rule abuse and evolution; a fixed annual/monthly testing cadence cannot be inferred.
- **Code-security reviews (§14.1), pen test/bounty programs (§14.3), continuing training (§14.4), incident handling and antifragile organizational learning (§14.5):** important methodologies, but no independent new Iron Bro signal without a concrete repository-observable decision and causal mechanism. Eventual code-level injection, secret exposure, incorrect authorization and missing negative paths are already covered by canonical records.
- **Rejected standalone:** compulsory bug-bounty programs, mandatory pentest schedules, absence of a particular security checklist, team composition or training style, and “every incident must automatically generate a new code signal.” These are organizational/context-specific recommendations, not inspectable recurring code defects.
- **Safe interpretation:** the source's incident-handling examples are illustrative, not instructions for reviewers to modify or destroy live data during an incident. Audits should use authorized synthetic test environments.

### Batch 3 changed files by disposition

| Type                                                               | Signal files                                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| New (2)                                                            | `SBD-SE-005`, `SBD-SE-006`                                                                                                                       |
| Enriched existing (14)                                             | `API-013`, `SE-022`, `AR-015`, `AR-009`, `TY-009`, `TY-007`, `CC-015`, `API-010`, `API-028`, `SE-014`, `RI-OB-004`, `SE-004`, `DE-002`, `TE-017` |
| Newly cited existing, publication-only (2)                         | `API-031`, `SE-013`                                                                                                                              |
| Citation/description updated on signals changed in earlier batches | `TY-006`, `SE-002`; new-in-this-PR `SBD-AR-001` and `SBD-OB-001` also enriched                                                                   |

### Final chapter-wide reconciliation

- **14/14 numbered chapters examined**, with each chapter in the table above linked to its actual disposition, including topics that produced no independent signals.
- **Eight newly authored signals across the book**, each with structured publication provenance and contextual diagnostic sections (`SBD-SE-001` through `SBD-SE-006`, `SBD-AR-001`, `SBD-OB-001`). Numbering was not reused or made to match chapter numbers.
- **Preserve original IDs** for existing signals; any chapter-specific additions must not overwrite unrelated sources.
- **Do not count individual examples or design techniques as new signals.** The key distinctions are: accepted payment versus settled payment; shared code versus distinct business meaning; low-level field exposure versus newly sensitive correlation; diagnostic leakage versus log injection; log existence versus log retention; and unsafe defaults versus unsupported toggle verification.
- **Final checks:** compare PR diff to chapter ledger, validate required YAML/frontmatter and metadata fields, verify every changed signal cites the book, inspect canonical overlap and concurrent branches, and run available CI where feasible. Record any unavailable validation honestly; a draft PR should not be merged just because chapter coverage is 100%.

## Final integration and editorial audit — 2026-12-02

### Result summary (unique files across all three batches)

| Disposition                                            | Number | Criteria                                                                                 |
| ------------------------------------------------------ | -----: | ---------------------------------------------------------------------------------------- |
| **New book-derived signals**                           |  **8** | SBD-SE-001–SBD-SE-006; SBD-AR-001; SBD-OB-001                                            |
| **Existing signals substantively enriched**            | **24** | Includes SE-008, enriched substantively in the subsequent independent review             |
| **Existing signals with Supporting Publications only** | **12** | Book supports an already sufficiently covered mechanism; no unnecessary duplicate record |
| **Total signal documents changed**                     | **44** | Eight new + 36 existing                                                                  |
| **Analysis documents changed**                         |  **1** | This `ANALYSIS.md`                                                                       |
| **Total PR files**                                     | **45** | Verified from PR #67 changed-file inventory                                              |

Count each signal **once** in its final disposition. For example, SE-014 gained only a source in Batch 1 but was substantively enriched in Batch 3; REL-004 gained a citation in Batch 2 but had already been enriched in Batch 1. The chapter-batch counts therefore must not be summed to obtain unique cumulative counts.

### Post-batch catalog reconciliation

Between creating PR #67 and completing Batch 3, many other content PRs were merged to `master`. The branch was synchronized with the latest `master` snapshot **0fee71d4344f933bc1c1b3dc26b6ccc50e735603**. Five files changed concurrently and required a deliberate content-level merge: `API-010`, `AR-005`, `AR-009`, `REL-007`, `SE-019`. The merge retained the newer canonical text and added the chapter-specific _Secure by Design_ source/case study. No other master changes were overwritten.

Five recently merged signals were identified as **already covering independent source findings** and given Supporting Publications **without creating duplicates or rewriting their otherwise sufficient content**:

- `MAP-AR-004`: the seven-service distributed monolith with enforced startup/release coupling, Chapter 13 §13.1, pp. 323–325.
- `AR-035`: the cross-service common utility library that forces many unrelated rebuilds/redeploys, Chapter 12 §12.5.2, pp. 311–312.
- `RG-CS-004` (_Long Parameter List_): many ambiguous arguments and same-type positional mix-ups, Chapter 12 §12.2, pp. 297–303.
- `RG-CS-003` (_Primitive Obsession_): domain values with unexpressed constraints, Chapter 5 and Chapter 12 §§12.1, 12.6–12.8.
- `RG-CS-014` (_Duplicate Code_): actual repeated business knowledge versus coincidentally similar textual fragments, Chapter 12 §12.5, pp. 310–313.

The above sources are also relevant to the narrower TY-009, AR-015 and AR-009. **Do not report two findings for a single underlying issue** merely because both catalog paths match. Semantic overlap can be retained at different scopes only when detection and remediation genuinely differ.

### Final validation performed

1. Checked the **complete 45-file PR inventory**, including all eight new signals and all modified existing signals.
2. Checked the resulting authoring frontmatter of **44/44** signal documents for a stable ID, title, summary, `source`, recognized category names, structured `supportingPublications`, explicit `reporter` decision, the book's publisher reference, and separate Problem/Consequences/Detection/Remediation/Exceptions sections. All passed these structural checks after one earlier missing `reporter: null` was corrected in SE-016.
3. Revisited the chapter mapping and the source's concrete examples, including the bank's `Payment`/`Confirm`/`Bounce` status table, ambiguous parameters, distinct DRY cases, historical currency lookup, cross-service data correlations and audit log confidentiality.
4. Checked the five overlapping master files after integration: all kept current master content plus exactly one _Secure by Design_ structured citation; all passed heading and ID consistency checks.
5. GitHub reported PR #67 as **mergeable: true**, **mergeable_state: clean** immediately after the master integration and bibliography reconciliation. The PR remains **Draft** and **unmerged**.
6. **CI limitation:** the live `master` repository tree contains no `.github/workflows/` files; the last checked head had **zero workflow runs** and **zero commit status contexts**. The repository provides `code:format:check`, `code:lint` and `code:check-types` npm scripts, but a complete local repository checkout/dependency installation was unavailable to this GitHub-connector editing session, so **these executable checks were not run**. Structural and source-level review is not a substitute for them.

### Final unresolved constraints

- The eight new signals are **literature-derived investigation prompts**, not proof of incidents in a user repository, confirmed vulnerabilities, or corporate implementation evidence. The book's deliberately anonymized insurance story must remain anonymous.
- GitHub integration and presence validation are complete, but automated formatting/type/lint checks remain **unverified**. Do not assert all CI is green.
- If further concurrent PRs land before merging, recheck master freshness and semantic collisions; the recorded clean mergeability was a snapshot, not a permanent guarantee.
- **No merge performed.** User approval is required before merging.

## Next actions

1. **All chapter batches and the final source-to-signal editorial review are complete.** See the Final integration and editorial audit above for exact counts and outcomes.
2. **Outstanding:** execute repository formatting, lint and type checks in a suitable full-checkout CI/local environment; check branch freshness before merge. Keep PR Draft and do not merge without explicit user approval.

## Independent signal review — 2026-12-02 (PR #67 follow-up)

This review was performed **after** the chapter-extraction and integration audit recorded above, on the existing PR branch. Its numbers describe only the changes introduced by the independent review, not all work originally present in the PR.

- **Scope:** all 44 signal documents in PR #67 were inspected against the current knowledge contract, original `Secure by Design` chapter examples, in-PR neighbors, and related canonical signals. **12 were modified**, **32 needed no additional content edits**; no signal was added, deleted, or assigned a new stable ID. The final inventory remains **8 new + 24 substantively enriched existing + 12 citation-only existing**.
- **Precise scope corrections:** SBD-SE-006 applies to sensitive relationships derived within one service as well as across services; SBD-OB-001 now describes missing audit **durability** rather than incorrectly implying ephemeral logs are durable.
- **Evidence and false-positive improvements:** SE-002 (trust-boundary validation), SE-004 (diagnostic confidentiality), TY-008 (machine parsing of error text), SE-008 (committed usable secrets versus fixtures/ciphertext), DE-002 (advisory reachability and risk decisions), TE-017 (consequential negative-path tests).
- **Semantic overlap correction:** API-013 is reserved for a publisher's misleading async-completion contract; the book's bank-giro case primarily illustrates consumer-side semantic mismatch already covered by SBD-AR-001 and potentially third-party trust-boundary validation under SE-022. Do not issue all three for one incorrect mapping.
- **Editorial deduplication:** AR-009 repeated its own Problem, Consequences, Detection, Remediation and Exceptions; duplicate guidance was removed while retaining unique source-specific mechanisms. TY-007 and SE-017 contained redundant Description sections; these were removed. No taxonomy field, publication title, source attribution, or legacy ID required alteration.
- **Source verification:** relevant primary passages of the 400-page book were inspected directly (XML resource amplification, feature flags, payment-registration/confirmation semantics, error classification, raw log input, log durability, data correlation and domain-boundary API design). Its citation points to the verified Manning publisher page. The many independent **non-book** citations already attached to canonical records were not all re-opened in this pass; this does not imply every prior publication was independently reverified.
- **Structural verification:** all 44 PR signal documents were re-fetched and checked for required headings, ID/name, recognized category values, explicit `reporter`, structured `supportingPublications` and the book citation. The three Refactoring.Guru files use intentional named slugs with separate canonical `RG-CS-...` IDs; these are not filename/ID errors. No new YAML field or unsupported category was introduced.
- **Validation not run:** `npm run code:format:check`, `npm run code:lint`, `npm run code:check-types` require a full installed checkout; they were not executed through this GitHub connector. GitHub Actions and commit-status checks had no runs/statuses on the inspected follow-up head. A custom document-structure audit is **not** an executable repository quality gate.
- **PR state:** remain Draft, unmerged and not marked Ready for Review; independent human/agent review and actual execution of available quality gates remain before merge. Do not treat earlier "mergeable clean" snapshots as current mergeability guarantees.

## Post-review master integration for PR #67 — 2026-12-02

The final merge attempt discovered that `master` had advanced by **215 commits** relative to merge base `0fee71d4344f933bc1c1b3dc26b6ccc50e735603`. The independent-review branch had **10 overlapping files** with the updated `master`.

All 10 were manually reconciled while keeping the newly added book citations and relevant detection guidance: `API-028`, `AR-005`, `AR-015`, `BE-005`, `RG-CS-004` (long-parameter-list), `REL-019`, `TE-024`, `TY-006`, `TY-007` and `TY-009`. In the three `TY-*` files, the newer _Effective TypeScript_ source citations and expanded diagnostic guidance from `master` were preserved together with the _Secure by Design_ material. Other changed files were taken from the PR without overwriting unrelated `master` changes.

This entry records **content-level conflict reconciliation**, not proof that the full repository's executable test, lint, type or formatting gates passed. The final PR merge commit and GitHub merge status are authoritative for whether the integrated tree was accepted.
