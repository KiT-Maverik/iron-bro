# A Philosophy of Software Design (2018) — Iron Bro source analysis

## Source and rules

- **Book:** John K. Ousterhout, _A Philosophy of Software Design_, first edition (v1.0 April 2018; provided PDF printing history also lists v1.01 November 2018), Yaknyam Press, ISBN 978-1-7321022-0-0.
- **Author's publication page:** https://web.stanford.edu/~ouster/cgi-bin/book.php
- **Input:** user-provided complete first-edition PDF, 188 PDF pages. Source content is paraphrased; no book pages or illustrations are committed.
- **Scope:** one book, one Draft PR; batches of five chapters; after each batch stop pending `go`.
- **Signal gate:** a repeatable and repository-inspectable issue with concrete diagnostic evidence, real consequences, legitimate exceptions and contextual remediation. No mechanical inversion of every recommendation.
- **Cross-PR dedup:** PRs #30 (Refactoring.Guru) and #31 (Clean Code) remain unmerged; PR #39 was merged into the PR #31 branch. Inspect the actual sibling branch contents before claiming that a publication update is missing; recheck integration before merge.

**Current progress: 21/21 numbered chapters, Preface, Index, 15 Design Principles and 14 Red Flags reviewed. 13 newly authored APSD signals and 10 original baseline signals enriched. Editorial audit complete; CI and cross-PR attribution integration remain outstanding. Draft PR #49, no merge.**

## Complete table of contents and coverage

| Chapter | Title                                                             | Status   | Recorded result                                                                                                        |
| ------- | ----------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1       | Introduction (It's All About Complexity)                          | Analyzed | Review philosophy; warning signs are hypotheses, not defects                                                           |
| 2       | The Nature of Complexity                                          | Analyzed | AR-015 enriched; change amplification, cognitive load, hidden dependencies                                             |
| 3       | Working Code Isn't Enough                                         | Analyzed | Tactical-vs-strategic practice is process guidance, not a standalone repository code signal                            |
| 4       | Modules Should Be Deep                                            | Analyzed | New APSD-001; AR-005 and AR-017 enriched; shallow interfaces distinct from file size                                   |
| 5       | Information Hiding (and Leakage)                                  | Analyzed | New APSD-002, APSD-003, APSD-004; AR-015, AR-017 and DO-002 enriched                                                   |
| 6       | General-Purpose Modules are Deeper                                | Analyzed | New APSD-005; APSD-001 enriched; compare general mechanism with use-case policy                                        |
| 7       | Different Layer, Different Abstraction                            | Analyzed | New APSD-006 and APSD-008; APSD-001 and AR-009 enriched                                                                |
| 8       | Pull Complexity Downwards                                         | Analyzed | APSD-004 enriched; configuration burden and legitimate caller-owned choices                                            |
| 9       | Better Together Or Better Apart?                                  | Analyzed | APSD-005, APSD-001, AR-005, AR-009 enriched; no cloned CC-045                                                          |
| 10      | Define Errors Out Of Existence                                    | Analyzed | New APSD-007; AR-013 and AR-014 enriched; no cloned CC-030 or RG-RT                                                    |
| 11      | Design it Twice                                                   | Analyzed | Alternative-design comparison is methodology; no independent repository signal                                         |
| 12      | Why Write Comments? The Four Excuses                              | Analyzed | New APSD-009; DO-002 enriched; avoid generic comment-coverage rules                                                    |
| 13      | Comments Should Describe Things that Aren't Obvious from the Code | Analyzed | New APSD-009 and APSD-010; DO-001, DO-002 and DO-003 enriched                                                          |
| 14      | Choosing Names                                                    | Analyzed | Existing unmerged CC-022 covers vague names; no duplicate; naming trade-offs documented                                |
| 15      | Write The Comments First                                          | Analyzed | APSD-001 enriched; comments-first workflow is methodology, not a code defect                                           |
| 16      | Modifying Existing Code                                           | Analyzed | New APSD-011; DO-002 and AR-015 enriched; tactical fixes as method are not an independent signal                       |
| 17      | Consistency                                                       | Analyzed | AR-006 enriched; distinguish meaningful conventions from forced uniformity                                             |
| 18      | Code Should Be Obvious                                            | Analyzed | APSD-009 enriched; generic Pair/tuple issues already in RG-RT-008; avoid categorical style bans                        |
| 19      | Software Trends                                                   | Analyzed | AR-009, AR-017 and APSD-001 enriched; inheritance/test/TDD conclusions scoped; existing sibling signals cover overlaps |
| 20      | Designing for Performance                                         | Analyzed | New APSD-012/013; APSD-001 and AR-015 enriched; require context and performance evidence                               |
| 21      | Conclusion                                                        | Analyzed | Reiterates complexity causes and design investment; no distinct inspectable new signal                                 |

**Supplementary material:** Preface (reviewed; author's context-dependent and explicitly non-dogmatic guidance), Index (reviewed as navigational aid), Summary of Design Principles (15/15 reviewed), Summary of Red Flags (14/14 reviewed). Mapping below.

## Batch 1 (chapters 1–5): source-to-signal decisions

| Source         | Candidate/problem                                | Disposition       | Rationale                                                                             |
| -------------- | ------------------------------------------------ | ----------------- | ------------------------------------------------------------------------------------- |
| Ch. 1          | "red flags" as a code-review method              | Not a signal      | Evaluation method, not an independently discoverable code failure                     |
| Ch. 2, 2.2–2.3 | Change amplification / duplicated design facts   | AR-015 enrichment | Already covered by multiple sources of truth; added dependency/format investigation   |
| Ch. 2, 2.2–2.3 | Cognitive load and unknown unknowns, in general  | Not a signal      | Symptoms, not a specific actionable causal mechanism                                  |
| Ch. 3          | Tactical programming / recurring quick patches   | Not a signal      | Workflow tendency; isolated patches need a concrete structural signal                 |
| Ch. 4, 4.3–4.7 | Shallow module/API                               | New APSD-001      | Interface depth and caller burden, not class size or method count                     |
| Ch. 4, 4.6     | Classitis / splitting on length alone            | AR-005 enrichment | Clarifies over-decomposition false positives; contextualizes cohesion                 |
| Ch. 4–5        | Uncontrolled public interface burden             | AR-017 enrichment | Extends already existing export/contract concern; distinguish APSD-001                |
| Ch. 5, 5.2     | Same format/policy knowledge in multiple modules | AR-015 enrichment | Already a multiple-maintained-fact mechanism                                          |
| Ch. 5, 5.3–5.5 | Temporal decomposition                           | New APSD-002      | Specific observable boundary mistake with shared knowledge                            |
| Ch. 5, 5.6     | Live mutable representation exposed to callers   | New APSD-003      | Owner mutation/representation leak, distinct from generic vendor coupling             |
| Ch. 5, 5.7     | Callers supply mechanically derivable values     | New APSD-004      | Concrete unsafe/misleading common-case API requirement                                |
| Ch. 4, 4.2     | Hidden informal usage constraints                | DO-002 enrichment | Usage constraints must be discoverable at the interface, not all documented elsewhere |

## Semantic duplicate checks and boundary notes

- **RG-CS-012 Shotgun Surgery** (unmerged PR #30) covers the change-amplification manifestation; do not create an Ousterhout-branded duplicate.
- **RG-CS-017 Lazy Class** covers almost-empty class without useful responsibility. APSD-001 instead requires evidence of an expensive public interface with little encapsulation value, including fully active modules.
- **RG-CS-023 Middle Man** and **RG-RT-001 Unnecessary Method Indirection** cover primarily forwarding shells. Only consider APSD-001 if independent interface-depth problems remain.
- **RG-CS-020 Inappropriate Intimacy** concerns direct internals coupling; APSD-003 specifically requires a live mutable representation escaping its owner.
- **CC-031 Third-Party API Details Leak Across Application Boundaries** concerns externally controlled vendor types, not all module-owned representation leaks.
- If the same root cause matches AR-015, APSD-002 and RG-CS-012, report once with the most diagnostic evidence.
- Canonical sibling documents remain in their own branches. An independent PR #49 review confirmed that many already have the 2018 Ousterhout reference; preserve them at integration instead of creating duplicate records or duplicate citations.

## Changes made in batch 1

- **New:** APSD-001, APSD-002, APSD-003, APSD-004 (4).
- **Substantively enriched with Supporting Publications:** AR-005, AR-015, AR-017, DO-002 (4).
- **Supporting Publications only:** none (0).
- **Rejected or consolidated:** broad complexity symptoms, tactical programming as a standalone signal, generic "information leakage", change amplification, "classitis" as a second label, and other overlapping generic abstraction symptoms (7 conceptual groupings).
- **Next at the time:** chapters 6–10 (subsequently completed in Batch 2).
- **Validation:** authored metadata and five standard signal sections reviewed manually; executable repository formatting/schema checks and integration verification not yet executed.

## Outstanding

1. Recheck semantic uniqueness against all open sibling branches after their integration; no one PR has the entire unmerged catalog.
2. Preserve and recheck Ousterhout references already present on sibling records during integration; assess remaining uncited candidates (for example RG-RT-002) individually rather than adding references mechanically.
3. Chapter 21 and both summaries completed. Remaining: executable CI / quality checks, publication reconciliation with sibling PRs, integration review.

## Batch 2 — Chapters 6–10 (PDF pages 50–98)

| Chapter / sections | Candidate and decision                                                                | Reasoning and duplicate boundary                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch. 6 §§6.1–6.5    | **New APSD-005**: use-case-specific policy in reusable mechanisms                     | Recognizable boundary: consumer workflow changes force core changes; distinguish CC-011 misplaced utilities and AR-005 unrelated responsibilities |
| Ch. 6 §§6.3–6.5    | **APSD-001 enriched**: excessively specialized or overly granular API                 | Keep the core abstraction simple without over-generalizing; no mechanical "all generality is good" rule                                           |
| Ch. 7 §§7.1–7.3    | **APSD-001 and AR-009 enriched**: pass-through interfaces, decorator proliferation    | Already covered by unmerged RG-CS-023 and RG-RT-001; do not label all wrappers as defects; dispatchers and meaningful decorators can be valid     |
| Ch. 7 §7.4         | Representation follows implementation rather than useful consumer operation           | **Covered by APSD-001/APSD-003**; no extra signal                                                                                                 |
| Ch. 7 §7.5         | **New APSD-006**: incidental parameters forwarded through uninterested intermediaries | Explicit propagation differs from RG-RT hidden call-time ambient dependencies                                                                     |
| Ch. 7 §7.5         | **New APSD-008**: shared context grows into mutable global dependency hub             | A warned-about trade-off in the author's suggested context solution; distinguish legitimate scoped, immutable contexts                            |
| Ch. 8 §§8.1–8.2    | **APSD-004 enriched**: internally knowable defaults/configuration passed to user      | Same underlying mechanism as unnecessary caller-provided details; avoid duplicate configuration signal                                            |
| Ch. 8 §8.3         | "Pull complexity down" as a universal rule                                            | **Rejected**: only relevant when lower module owns the concern and simplifies many callers; no god-module mandate                                 |
| Ch. 9 §§9.1–9.4    | Cohesion, information sharing, duplication and special/general separation             | **APSD-005, AR-005, AR-009 enriched**; repeated code already covered by RG-CS Duplicate Code in PR #30                                            |
| Ch. 9 §§9.5–9.7    | UI selection/cursor and undo-history examples                                         | **APSD-005 evidence**; do not create an example-specific signal                                                                                   |
| Ch. 9 §9.8         | Conjoined methods separated despite shared state                                      | **APSD-001 and AR-005 enriched**; unmerged CC-045 already covers scattered closely related implementation                                         |
| Ch. 10 §§10.2–10.5 | Routine conditions implemented as exceptions                                          | **AR-013 enriched**; Refactoring.Guru routine-exception signal exists in PR #30                                                                   |
| Ch. 10 §§10.6–10.7 | Low-level masking versus centralized error response generation                        | **AR-014 enriched** on failure suppression; unmerged CC-030 handles misaligned error taxonomy/aggregation; no clone                               |
| Ch. 10 §10.8       | Crash on unrecoverable errors                                                         | **Not promoted**: depends on service availability, replication, fault tolerance and contract; not a universal prohibition or mandate              |
| Ch. 10 §10.9       | **New APSD-007**: avoidable special-state branching                                   | Neutral/empty representation can sometimes remove repeated branches, only if absent and empty have the same semantics                             |
| Ch. 10 §10.10      | Masking genuine losses and peer failures                                              | **AR-014 enriched**; caller-important failures must remain observable                                                                             |

### Change inventory — Batch 2

- **New signals (4):** APSD-005, APSD-006, APSD-007, APSD-008.
- **Existing signals substantively enriched with relevant Supporting Publications (6):** APSD-001, APSD-004, AR-005, AR-009, AR-013, AR-014.
- **Existing signals citation-only (0).**
- **Rejected/consolidated dispositions:** 12 source candidates in the table were merged into earlier signals, deferred to canonical unmerged PRs, or judged too broad/contextual to report independently. The other four rows identify new signals.
- **Running totals:** 8 new signals (APSD-001 through APSD-008) and 7 distinct baseline catalog signals enriched (AR-005, AR-009, AR-013, AR-014, AR-015, AR-017, DO-002). New signals APSD-001 and APSD-004 were also enriched in Batch 2.
- **Coverage at the end of Batch 2:** 10 / 21 chapters. Chapters **11–15** were subsequently completed in Batch 3. Supplementary red-flag and principle summaries remain for final audit.
- **Source:** supplied first-edition PDF, pages 50–98. Chapter and section locators are verified from this source; external author page is a bibliographic locator, not a substitute for chapter text.
- **Validation:** required sections and publication citations authored; schema/format/CI executable checks not run in this GitHub-only session.

### Cross-branch publication follow-up

When PR #30 / #31 integrate, cite this Ousterhout edition on their canonical signals where the book directly supports the underlying mechanism, particularly RG-CS-023 (pass-through methods), RG-RT-001 (shallow forwarding), RG-CS Duplicate Code, routine exceptions (RG-RT), CC-030 (error handling abstraction), and CC-045 (conjoined methods). Do not overwrite independent branch edits or create shadow copies.

## Batch 3 — Chapters 11–15 (PDF pages 99–141)

| Source                 | Candidate / evidence                                                                                                                    | Decision                                              | Duplication / practical signal boundary                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch. 11                 | Designing multiple substantially different text-editing interfaces and comparing consumer costs                                         | **No new signal**                                     | A design exploration technique, not a discoverable defect solely because only one design was sketched                                          |
| Ch. 11                 | Character-by-character text API forces callers into repetitive loops                                                                    | **APSD-001 / APSD-005 already cover**                 | Caller burden and poor mechanism/use-case boundary; no duplicate design-it-twice signal                                                        |
| Ch. 12 §12.1           | A signature cannot express a method's inclusive/exclusive range, side effects or usage limits                                           | **New APSD-009**                                      | Consequential unresolved consumer contract; DO-002 concerns a documented contract hidden away, not one lacking specification                   |
| Ch. 12 §§12.2–12.4     | Delayed comments, reluctance to write comments, comments as a general requirement                                                       | **Not new signals**                                   | Process/discipline observations; no blanket missing-comment violation or quantitative comment quota                                            |
| Ch. 12 §12.5           | Design intent and non-obvious constraints absent from code                                                                              | **APSD-009 and DO-002**                               | Require demonstrable reader- or caller-relevant missing knowledge                                                                              |
| Ch. 13 §13.1           | Commenting conventions and tool formats                                                                                                 | **Not a signal**                                      | Local documentation workflow style alone is not a code weakness                                                                                |
| Ch. 13 §13.2           | Trivial comments simply repeat code or identifier names                                                                                 | **DO-001 enriched**                                   | Existing low-information documentation mechanism; not a new Ousterhout-branded record                                                          |
| Ch. 13 §13.3           | Field/container shape, units, missing-key meaning, offset semantics omitted                                                             | **APSD-009**                                          | Same missing-consumer-semantics mechanism; comments only where types/conventions are insufficient                                              |
| Ch. 13 §13.4 and §13.6 | Line-by-line comment narration obscures purpose and non-obvious rationale                                                               | **DO-001 enriched**                                   | More abstract explanation of intent may help complex code; not a blanket comment requirement                                                   |
| Ch. 13 §13.5           | `IndexLookup` interface comment exposes internal RPC names, concurrency constants, or low-level implementation while obscuring real API | **New APSD-010**                                      | Private mechanics misrepresented as consumer contract. Distinct from APSD-001 (underlying weak abstraction) and DO-001 (unhelpful boilerplate) |
| Ch. 13 §13.5           | Correct use depends on unstated argument, return, failure, side-effect or progress semantics; e.g. `isReady()`                          | **APSD-009**                                          | Define caller-observable behavior, not how the operation implements it                                                                         |
| Ch. 13 §13.7           | Distributed invariants for statuses or zombie servers have no discoverable canonical design explanation                                 | **DO-002 and DO-003 enriched**                        | One authoritative design explanation with specific references; when possible derive/enforce shared facts rather than duplicate checklists      |
| Ch. 14 §§14.1–14.4     | One name `block` stands for both logical file-block and physical disk-block numbers, making misuse plausible                            | **Existing CC-022 in unmerged PR #31; no new record** | Same misleading-identifier defect; CC-022 already carries the first-edition source in PR #31, subject to integration verification              |
| Ch. 14 §§14.3–14.5     | Vague names, overloaded meaning, predicate booleans and scope-dependent short names                                                     | **Existing CC-022; no new signal**                    | No universal minimum identifier length; established conventions and very local loop indices may suffice                                        |
| Ch. 14 §14.3           | Name impossible to make precise because one variable embodies several concepts                                                          | **CC-022 / broader decomposition checks**             | Inspect underlying concept and representation, not merely rename by style rule                                                                 |
| Ch. 15 §§15.1–15.2     | Write interface comments before the implementation                                                                                      | **No new signal**                                     | Process chronology is not observable as an enduring code-level defect; absence of evidence of earlier comment writing cannot be a finding      |
| Ch. 15 §15.3           | A complete interface contract is extremely hard to describe concisely                                                                   | **APSD-001 enriched**                                 | A clue to inspect the _actual API_ for excess complexity; long comments are not themselves grounds for a finding                               |
| Ch. 15 §§15.4–15.6     | Author's experience, productivity and fun writing comments early                                                                        | **No signal**                                         | Methodology and subjective process benefits, not inspectable code weakness                                                                     |

### Batch 3 results and evidence

- **New signals (2):** APSD-009 (missing consequential consumer-facing API semantics), APSD-010 (private implementation mechanics advertised as public API contract).
- **Existing signals substantively enriched and cited (4):** DO-001 (obvious code-comment noise), DO-002 (discoverability of cross-module design decisions), DO-003 (traceability from documented invariant to enforcing code), APSD-001 (hard-to-describe interface red flag).
- **Existing signal citation-only (0)** in this PR batch; each citation update includes diagnostic or remediation content.
- **Cross-PR dedup:** CC-022 in open PR [#31](https://github.com/KiT-Maverik/iron-bro/pull/31) already covers misleading identifiers **and already cites Ousterhout Chapter 14**. No shadow copy or new signal is needed; verify citation retention after integration.
- **Source-specific qualification:** no categorical mandate to comment every declaration, increase variable-name length, choose one API design by process alone or require a comments-first git chronology.
- **Source location:** direct review of user-provided first-edition PDF pp. **99–141**, including Chapter 13 code and interface-documentation examples and Chapter 14's file-block/disk-block ambiguity. The author-page link is bibliographic; it is not claimed to contain the text.
- **Running total (Chapters 1–15):** **10 new APSD signals**, **9 distinct original baseline signals** substantively enriched (`AR-005`, `AR-009`, `AR-013`, `AR-014`, `AR-015`, `AR-017`, `DO-001`, `DO-002`, `DO-003`). Newly created APSD-001/APSD-004 have also received subsequent enrichment.
- **Verification scope:** records and source-to-signal mapping checked for canonical metadata/sections, semantic overlap and source attribution; full repository formatter/schema/CI runs and integration of sibling branches still pending.
- **Next at the end of Batch 3:** chapters 16–20 (now completed in Batch 4); chapter 21 and supplemental Principles/Red Flags summaries remain.

## Batch 4 — Chapters 16–20 (first-edition PDF pp. 142–175)

| Source                                     | Candidate / source-grounded mechanism                                                   | Decision                                 | Semantic overlap and boundary                                                                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch. 16 §16.1                               | Tactical minimal patch increases special cases and long-term complexity                 | **No standalone signal**                 | Development-process pressure is not itself an inspectable code defect; diagnose concrete state/dependency/API issues when present              |
| Ch. 16 §16.2                               | Behavioral comments become stale after nearby changes                                   | **New APSD-011**                         | Current documentation contradicts implementation, not merely low knowledge locality                                                            |
| Ch. 16 §16.3                               | Non-obvious bug-fix reasoning exists only in the commit log                             | **DO-002 enriched**                      | Durable constraint must be discoverable from the current implementation; commit history remains useful for provenance                          |
| Ch. 16 §16.4                               | Same design decision explained independently in multiple code comments                  | **AR-015 enriched**                      | Independently edited duplicate rationale can drift; use authoritative text with concise local pointers                                         |
| Ch. 16 §16.5                               | Review diffs for comments and leftover debugging work                                   | **No standalone signal**                 | Good workflow; missing review ritual alone is not a code-level failure                                                                         |
| Ch. 16 §16.6                               | Comments that describe intent instead of volatile implementation details                | **APSD-011 / DO-001 already cover**      | High-level accurate rationale may survive implementation changes; no forced comment style                                                      |
| Ch. 17 §§17.1–17.2                         | Inconsistent naming, patterns, invariants or interfaces for equivalent responsibilities | **AR-006 enriched**                      | Require evidence of semantic equivalence and reader/agent confusion; do not create duplicate "inconsistent design" signal                      |
| Ch. 17 §17.3                               | Overly rigid consistency forces dissimilar concepts into identical patterns             | **AR-006 false-positive clarification**  | Uniformity is inappropriate where real requirements differ                                                                                     |
| Ch. 18 §18.1                               | Intentional white space and clear code layout                                           | **No new signal**                        | Style alone does not establish meaningful potential defect, and automated formatting may already address it                                    |
| Ch. 18 §18.2, event handlers               | Dispatch/thread/lifecycle assumptions unstated at a public callback boundary            | **APSD-009 enriched**                    | Missing caller-required behavior distinct from RG-DP-009 hidden mandatory observer action in unmerged design-pattern branch                    |
| Ch. 18 §18.2, Pair                         | Pair/tuple members hide domain roles                                                    | **Existing RG-RT-008 in PR #30**         | Existing record already cites Ousterhout Chapter 18.2 in its own branch; preserve during integration                                           |
| Ch. 18 §18.2, declaration/allocation types | Declaring `List` but constructing `ArrayList`                                           | **Rejected as a universal signal**       | Interface-based programming and deliberate polymorphism can improve decoupling; report only concrete hidden behavior/contract risk             |
| Ch. 18 §18.2, RaftClient                   | Constructor starts threads that outlive `main` contrary to caller expectations          | **APSD-009**                             | Need documented execution/lifecycle contract; constructor side effects may also be covered by specific RG-RT signal                            |
| Ch. 19 §19.1                               | Implementation inheritance exposes parent and child internals                           | **Existing RG-CS-020 in PR #30**         | Existing record already cites Ousterhout Chapter 19.1 in its own branch; distinguish harmless interface inheritance                            |
| Ch. 19 §19.2                               | Feature increments vs coherent abstraction design                                       | **No standalone signal**                 | Methodology/trade-off, not automatically a defect in code                                                                                      |
| Ch. 19 §19.3                               | Unit/system test regression protection enables safe refactoring                         | **Existing CC-023 and CC-037 in PR #31** | Not a new "unit tests are mandatory" signal; precise regression gaps already covered                                                           |
| Ch. 19 §19.4                               | Author criticizes TDD as overly tactical but accepts tests-first for bug fixes          | **Not promoted**                         | Contested procedural preference; specific unprotected behavior is captured elsewhere                                                           |
| Ch. 19 §19.5                               | Inappropriate over-application of design patterns                                       | **AR-009 enriched**                      | Inspect _unjustified speculative abstraction_ rather than treating all patterns as suspect; more specific RG-DP misuse signals take precedence |
| Ch. 19 §19.6                               | Trivial getter/setter exposure increases supported surface and representation knowledge | **AR-017 and APSD-001 enriched**         | Accessors are context-dependent; distinguish escaping mutable data (APSD-003) and useful stable domain queries                                 |
| Ch. 20 §§20.1–20.2                         | Speed-related complexity added without grounded bottleneck or benefit                   | **New APSD-012**                         | Require an actual complexity-adding optimization and meaningful missing evidence; no blanket profiling obligation                              |
| Ch. 20 §§20.3–20.4, Figs. 20.2–20.3        | Repeated allocation checks and shallow calls on proven frequent Buffer operation        | **New APSD-013**                         | More diagnostic than broad shallow interfaces, special-state branches or CC-064 lost early termination                                         |
| Ch. 20 §20.4                               | Buffer keeps cached `totalLength` instead of recomputing from every chunk               | **AR-015 exception enriched**            | Derived redundant state can be justified by measured common-path cost if one owner enforces consistency                                        |
| Ch. 20 §20.5                               | Design simplification can improve both readability and speed                            | **APSD-001 enriched**                    | No assertion that every method call is expensive in modern runtimes; measure before performance findings                                       |

### Batch 4 change inventory

- **New signals (3):** APSD-011 (stale behavioral documentation), APSD-012 (unjustified optimization complexity), APSD-013 (measurable redundant work on critical paths).
- **Existing signals substantively enriched and cited (7):** AR-006, AR-009, AR-015, AR-017, DO-002, APSD-001 and APSD-009. AR-015 received a further false-positive qualification from Chapter 20.
- **Citation-only updates (0):** every changed Supporting Publications attribution in this batch accompanied practical review guidance.
- **Consolidation:** rejected generic Agile/TDD and code-style mandates; mapped generic tuple misuse, deep inheritance coupling, unit test/refactor confidence and observer lifecycle to existing open sibling PR signals. No duplicate files were created for those signals.
- **Running totals (Chapters 1–20):** **13 new APSD signals**, **10 distinct original baseline records substantively enriched** (`AR-005`, `AR-006`, `AR-009`, `AR-013`, `AR-014`, `AR-015`, `AR-017`, `DO-001`, `DO-002`, `DO-003`). New APSD records may also be enriched in later batches.
- **Source verification:** reviewed first-edition PDF Chapter 16 at p. 142 through Chapter 20 at p. 175, including RAMCloud Buffer code/figure descriptions. The book's historical latency and storage cost examples are not assumed to be present-day universal constants.
- **Validation:** metadata and required sections checked when authoring; full formatter/schema/CI and sibling-PR integration still pending.
- **Next:** Chapter **21**, then the book's **Summary of Design Principles**, **Summary of Red Flags** and final full-book audit.

### Cross-branch attribution follow-up

Preserve IDs and authorship when integrating sibling branches. Independent review verified that RG-RT-008, RG-CS-020, CC-023 and CC-037 already contain first-edition Ousterhout citations. RG-DP-009 remains an optional attribution candidate only if a precise source mechanism matches the canonical record; avoid mechanically attaching publications.

## Final batch — Chapter 21 and supplementary source audit

**Source inspected directly:** Chapter 21, PDF pp. 176–177; Preface pp. 9–11; Index pp. 178–184; _Summary of Design Principles_ p. 185; _Summary of Red Flags_ pp. 186–187. This is the supplied **2018 first edition**. The author's publication page references a revised second edition (2021), which has not been substituted for the attached source.

**Chapter 21: no new signal.** The author revisits dependencies, obscurity, shallow interfaces, avoidable error cases, documentation separation and strategic design investment. These are either causal mechanisms already captured in Chapters 1–20 or engineering process guidance; an additional vague complexity signal would not aid an agent's diagnosis. The Preface explicitly states the author's views are experience-based and open to revision. The Index contains no new normative findings.

### Summary of Design Principles — 15/15 source checks

| #   | Principle paraphrase                                                 | Existing signal or disposition                                                                       |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Numerous minor complexities compound                                 | A diagnostic frame, not a separate detectable issue; investigate concrete AR-015/APSD-001 conditions |
| 2   | Functionally working code is insufficient design proof               | Process framing; no new signal                                                                       |
| 3   | Invest incrementally in better structure                             | Process framing; no new signal                                                                       |
| 4   | Favor useful depth behind a simple interface                         | APSD-001                                                                                             |
| 5   | Make the frequent use case straightforward                           | APSD-001; APSD-004                                                                                   |
| 6   | Caller interface simplicity can matter more than internal simplicity | APSD-001; APSD-004; evaluate overall system impact                                                   |
| 7   | General-purpose capabilities can be deeper                           | APSD-005, with exceptions                                                                            |
| 8   | Separate reusable mechanisms from specific policy                    | APSD-005                                                                                             |
| 9   | Distinct layers should supply distinct abstraction                   | APSD-001; RG-CS-023 / RG-RT-001 in sibling PR #30                                                    |
| 10  | Encapsulate owned complexity within the responsible component        | APSD-004; APSD-005                                                                                   |
| 11  | Avoid needless error and exceptional states when semantics permit    | APSD-007; AR-013; AR-014                                                                             |
| 12  | Deliberately compare designs                                         | Methodology, not an observable defect by itself                                                      |
| 13  | Explain non-obvious matters, not obvious code                        | DO-001; APSD-009; APSD-010                                                                           |
| 14  | Optimize for maintainable reading                                    | Underlying diagnostic causes (e.g., APSD-009, sibling CC-022), not universal style rule              |
| 15  | Grow coherent abstractions as the design evolves                     | Process strategy; resulting policy mixing may be APSD-005 or AR-005                                  |

**Result:** 15/15 considered, none justifies an independently actionable new signal only because it is phrased as a positive design principle.

### Summary of Red Flags — 14/14 source checks

| #   | Red Flag                                            | Canonical coverage                                                                                                                     |
| --- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Shallow Module                                      | APSD-001                                                                                                                               |
| 2   | Information Leakage                                 | AR-015; APSD-002; sibling RG-CS-012 for distributed change effects                                                                     |
| 3   | Temporal Decomposition                              | APSD-002                                                                                                                               |
| 4   | Overexposure                                        | APSD-001 (common-use interface burden), APSD-004 (avoidable caller choices), AR-017 (excess public contract)                           |
| 5   | Pass-Through Method                                 | RG-CS-023 / RG-RT-001 **only in sibling PR #30**; APSD-001 covers broader shallow interfaces                                           |
| 6   | Repetition                                          | RG-CS-014 Duplicate Code **in sibling PR #30**; AR-015 for independently copied design facts                                           |
| 7   | Special-General Mixture                             | APSD-005                                                                                                                               |
| 8   | Conjoined Methods                                   | AR-005; CC-045 **in sibling PR #31**                                                                                                   |
| 9   | Comment Repeats Code                                | DO-001                                                                                                                                 |
| 10  | Implementation Documentation Contaminates Interface | APSD-010                                                                                                                               |
| 11  | Vague Name                                          | CC-022 **in sibling PR #31**                                                                                                           |
| 12  | Hard to Pick Name                                   | Diagnostic symptom; investigate CC-022, AR-005 or APSD-001 depending on underlying issue; not itself proof of a defect                 |
| 13  | Hard to Describe                                    | APSD-001 for an overly complex interface; APSD-009 for truly unspecified contract details; do not treat comment length as the defect   |
| 14  | Nonobvious Code                                     | Broad symptom; investigate concrete CC-022, RG-RT-002 Opaque Complex Expressions (**sibling PR #30**) or APSD-009; no catch-all new ID |

**Result:** 14/14 red flags considered. Most targeted sibling citation records already contain Ousterhout references in their respective branches; remaining integration and source-fit checks are documented below.

### Final PR editorial review

- **Source coverage:** all 21 chapters; Preface; Index; 15 numbered principles; 14 explicitly labeled red flags.
- **New records:** 13 stable APSD IDs, each with `Problem`, `Consequences`, `Detection`, `Remediation`, `Exceptions`, literature-derived attribution, contextual exceptions and supporting publication.
- **Previously existing baseline records enriched:** 10 distinct original records: `AR-005`, `AR-006`, `AR-009`, `AR-013`, `AR-014`, `AR-015`, `AR-017`, `DO-001`, `DO-002`, `DO-003`. APSD-001, APSD-004 and APSD-009 were also enriched in later batches.
- **Final batch:** 0 new signals, 1 existing-in-this-PR signal substantively enriched (`APSD-001` for common-case overexposure), 0 citation-only changes.
- **Legacy category remediation:** DO-001 and DO-002 use allowed categories. Independent PR #49 review further replaced the misleading frontend/testing tags on general-purpose AR-005 with architecture/code-quality, and added mechanism-relevant tags on AR-009, AR-013 and AR-014.
- **Read-only structural audit:** all 13 new APSD records and 10 enriched baseline records have required headings, matching IDs and Ousterhout Supporting Publications; the new records' publication titles are within the 300-character limit. The PR diff contains 24 Markdown files only, no app/API/DB changes.
- **Metadata remediation:** all 13 new records now explicitly use valid primary categories and `architectureStyles/languages/frameworks: [agnostic]` with other facets left unclassified; first-edition publication titles consistently use John K. Ousterhout.
- **False-positive controls:** do not condemn large methods solely by line count, legitimate phases, useful contexts, explicit policy choices, immutable/generated duplicate data, correct failure containment, proper accessors, design patterns, tests-first chronology or measured optimizations solely due to their presence.
- **Technical source distinction:** source PDF is 2018 first edition; do not silently borrow the 2021 edition's additional and revised material.

### Remaining limitations before merge-readiness

1. **Cross-PR publication reconciliation.** Direct reads from the open PR #30/#31 branches verified first-edition Ousterhout citations already present in RG-CS-014, RG-CS-020, RG-CS-023, RG-RT-001, RG-RT-008, RG-RT-022, CC-022, CC-023, CC-030, CC-037 and CC-045. Do **not** add them again. RG-RT-002 has no such citation; determine whether Chapter 18's code-obviousness discussion supports its precise mechanism before any owner-branch change. Recheck source union and potential conflicts only when the sibling branches are integrated into this PR's base.
2. **Executable checks.** A GitHub-only editing environment cannot run local repository formatter, schema, lint, type or application build checks. Read-only metadata/source review does **not** prove green CI. Recheck after branch integration.
3. **Concurrent edits — reconciled for current base.** Merged `master` at `b26bb04e6270a8299453eded63bab78e05d94407` into this book branch with an explicit two-parent merge commit (`1a9ad8625b9e02ec143f550072762bf0ed328d03`), preserving both master revisions and Ousterhout additions to 10 shared AR/DO records. All existing master Supporting Publications entries in those 10 files were rechecked and retained. GitHub reported `mergeable_state: clean` after reconciliation. Future concurrent merges should still be rechecked.
4. **Status:** editorial/content review completed, but merge readiness remains conditional on executable checks and independent review of these amendments. Keep the PR Draft; do not merge.

### Independent signal-quality review — 2026-12-02, PR #49

- **Scope:** 13 new APSD documents and all 10 amended AR/DO documents individually inspected for mechanism, evidence threshold, consequences, remediation, false-positive guards, metadata and overlap. The 24th changed Markdown file is this analysis.
- **Substantive corrections on this review branch:** AR-009 now requires evidence of a _currently used_ abstraction that adds cost without value, explicitly deferring unused speculative scaffolding to RG-CS-018; AR-013 now separates invariant checks from essential trust/concurrency protections; AR-014 supplies general fault-propagation remediation before its database-specific case; DO-001 includes an audience-sensitive evidence gate and distinguishes RG-CS-013's code-clarity problem; AR-005 has appropriately general categories; APSD-011 can detect an inherited stale contract even without a current-diff trigger.
- **Other reviewed signals:** retained their current text because the content gives usable investigation procedures, contextual exceptions and appropriate source mappings without a demonstrated corrective edit. Lack of editing is not a substitute for future independent review.
- **Source check:** first-edition PDF page text was reopened for the context/pass-through analysis (Chapter 7), design cost and module boundaries (Chapters 8–9), and the performance rationale/critical-path example (Chapter 20). The Stanford book page explicitly describes the _2021 second edition_ and is bibliographic only, not a substitute for the supplied first-edition text. AWS and Dropbox original articles were available for cross-check; some other historical book references were not directly accessible in this session.
- **Outstanding verification:** editable checkout, full formatter/schema/lint/type execution and exhaustive validation of every non-Ousterhout secondary book publication were not available in the GitHub-only environment. Read-only metadata checks do not prove green CI.
