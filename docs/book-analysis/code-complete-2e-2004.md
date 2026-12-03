# Code Complete (2nd edition, 2004) — Iron Bro book analysis

## Bibliography and provenance

- **Book:** Steve McConnell, *Code Complete: A Practical Handbook of Software Construction*, 2nd edition (2004).
- **Publisher:** Microsoft Press, a division of Microsoft Corporation.
- **ISBN:** 978-0-7356-1967-8 (ISBN-10: 0-7356-1967-0).
- **Publication listing:** https://www.microsoftpressstore.com/store/code-complete-9780735619678
- **Source analyzed:** User-provided 952-page PDF; printed page references below follow the book, not PDF page numbers.
- **Scope:** One dedicated draft PR, five sequential chapters per batch, stop after each batch until the user's next `go`.

### Microsoft attribution: essential evidence boundary

**Microsoft Press published the book; publication is not a verified Microsoft engineering observation.** The copyright page explicitly says that the book represents the author's views and that its illustrative organizations and events are fictitious unless separately established. No signal extracted merely from the book may be reported as “observed at Microsoft,” assigned Microsoft as a reporter, or counted as a real-world review confirmation. New or previously existing signals receive a `supportingPublications` entry attributing the relevant passage to **Steve McConnell and Microsoft Press (2004)**. Preserve existing `basis`, `source`, and `reporter`; attribution does not change their meaning. Only a separately evidenced, specifically identified Microsoft incident could support an employer-specific observation; require the exact passage and independent context.

The book synthesizes published research and professional experience from many sources. It is evidence of a published engineering recommendation, not telemetry or an employer case-study database. Do not turn general guidance into unconditional code-review rules; evaluate modern language/runtime features and supported exceptions. Do not quote long source passages or commit copyrighted book content.

## Complete contents and status

| # | Chapter | Status |
| --- | --- | --- |
| 1 | Welcome to Software Construction | Analyzed (batch 1) |
| 2 | Metaphors for a Richer Understanding of Software Development | Analyzed (batch 1) |
| 3 | Measure Twice, Cut Once: Upstream Prerequisites | Analyzed (batch 1) |
| 4 | Key Construction Decisions | Analyzed (batch 1) |
| 5 | Design in Construction | Analyzed (batch 1) |
| 6 | Working Classes | Analyzed (batch 2) |
| 7 | High-Quality Routines | Analyzed (batch 2) |
| 8 | Defensive Programming | Analyzed (batch 2) |
| 9 | The Pseudocode Programming Process | Analyzed (batch 2) |
| 10 | General Issues in Using Variables | Analyzed (batch 2) |
| 11 | The Power of Variable Names | Analyzed (batch 3) |
| 12 | Fundamental Data Types | Analyzed (batch 3) |
| 13 | Unusual Data Types | Analyzed (batch 3) |
| 14 | Organizing Straight-Line Code | Analyzed (batch 3) |
| 15 | Using Conditionals | Analyzed (batch 3) |
| 16 | Controlling Loops | Analyzed (batch 4) |
| 17 | Unusual Control Structures | Analyzed (batch 4) |
| 18 | Table-Driven Methods | Analyzed (batch 4) |
| 19 | General Control Issues | Analyzed (batch 4) |
| 20 | The Software-Quality Landscape | Analyzed (batch 4) |
| 21 | Collaborative Construction | Analyzed (batch 5) |
| 22 | Developer Testing | Analyzed (batch 5) |
| 23 | Debugging | Analyzed (batch 5) |
| 24 | Refactoring | Analyzed (batch 5) |
| 25 | Code-Tuning Strategies | Analyzed (batch 5) |
| 26 | Code-Tuning Techniques | Analyzed (batch 6) |
| 27 | How Program Size Affects Construction | Analyzed (batch 6) |
| 28 | Managing Construction | Analyzed (batch 6) |
| 29 | Integration | Analyzed (batch 6) |
| 30 | Programming Tools | Analyzed (batch 6) |
| 31 | Layout and Style | Analyzed (batch 7) |
| 32 | Self-Documenting Code | Analyzed (batch 7) |
| 33 | Personal Character | Analyzed (batch 7) |
| 34 | Themes in Software Craftsmanship | Analyzed (batch 7) |
| 35 | Where to Find More Information | Analyzed (batch 7) |

The Preface, checklists, bibliography and index also require a final supplementary coverage review; these are not numbered chapters.

## Batch 1 — chapters 1–5 (complete)

| Chapter / source | Repository-observable candidate | Canonical outcome / reason |
| --- | --- | --- |
| 1, §§1.1–1.3 | Treat construction, debugging or engineering discipline itself as a code smell | **Not a signal**; development-process framing without a specific source-visible defect |
| 2, §§2.1–2.3 | Rigid metaphor or single-methodology allegiance | **Not a signal**; heuristic framing, not a concrete inspectable implementation defect |
| 3, §§3.1–3.4 | Missing problem definition and upfront preparation | **Not promoted**; requirements/process concern without demonstrable defective code-level cause. Apply only if a concrete violated repository contract can be traced |
| 3, §3.5, pp. 45–46 | Unexpected direct communication between subsystems in a declared architecture | **AR-027**; requires a real, documented layering/dependency boundary, not merely a missing diagram |
| 3, §3.5, pp. 45–53 | Architecture must account for data, resources, errors, performance and change | **No catch-all signal**; these are distinct constraints and mostly later-chapter topics; investigate the concrete mechanism before matching existing signals |
| 4, §4.1, pp. 61–66 | Programming-language suitability | **Not promoted**; technology choice alone is not bad code, and 2004 language comparisons are historically contingent |
| 4, §4.2, p. 66 | Equivalent components use inconsistent programming conventions | **AR-006**; only when inconsistency materially obscures architecture or maintenance; no enforced formatting preference |
| 4, §§4.3–4.4, pp. 66–70 | Choosing inappropriate construction practices for technology maturity | **Not a signal** without source-visible consequences and a concrete decision that violates supported constraints |
| 5, §5.2, pp. 79–81; §5.3, p. 105 | Low cohesion / unrelated responsibilities in one owner | **AR-005**, not a new class-size rule |
| 5, §5.3, pp. 92–93, 100 | Internal implementation details needlessly public | **AR-017**; a package/public consumer boundary and demonstrated cost must exist |
| 5, §5.3, pp. 94–95, 107 | Changeable decisions, constants and data ownership scattered among modules | **AR-015**, not a second duplication signal |
| 5, §5.3, pp. 100–102 | Coupling to undocumented collaborator-internal semantics | **CC-013**; distinguish from unsafe temporal operation order and purposeful contract-level coupling |
| 5, §5.3, p. 102 | Hidden initialization / operation-order prerequisite | **CC-018**, not a second semantic-coupling report for the same root cause |
| 5, §5.3, pp. 103–105 | Force-fitting patterns or creating an abstraction only to use it | **AR-009**; assess demonstrated cost and real extension needs, not the mere presence of a pattern |
| 5, §5.3, pp. 89–99 | Information hiding, encapsulation, subclassing and change isolation | **Covered by existing AR-005, AR-017, AR-015, AR-009 and related signals**; do not turn every design heuristic into a duplicate |
| 5, §§5.4–5.5, pp. 110–121 | Iterative designs, prototyping, top-down/bottom-up and methodology choice | **Not promoted**; methods for developing design, not independent code-level symptoms |

**Batch-1 outcome:** 0 new signals; 0 substantive content enrichments; 8 existing records given the relevant Microsoft Press supporting publication (AR-005, AR-006, AR-009, AR-015, AR-017, AR-027, CC-013, CC-018). All first-five-chapter opportunities were considered in the source; the decision not to create a new record follows semantic deduplication, not absence of useful material.

**Batch 1 handoff:** chapters 6–10 were subsequently completed in batch 2. Revisit all citations and semantic coverage when other book PRs are merged.


## Batch 2 — chapters 6–10 (complete)

**Scope:** Ch. 6 *Working Classes* (pp. 125–160), Ch. 7 *High-Quality Routines* (pp. 161–186), Ch. 8 *Defensive Programming* (pp. 187–213), Ch. 9 *The Pseudocode Programming Process* (pp. 215–234), and Ch. 10 *General Issues in Using Variables* (pp. 237–258). Every numbered chapter was examined from the user-provided PDF, including chapters that yielded no independently new signal.

**Outcome:** **2 new signals** (CCOMP-001 and CCOMP-002); **0 existing signals substantively rewritten**; **25 distinct existing signals updated with source attribution only**, including **20 newly attributed to this book** and **5 already attributed in batch 1 whose bibliography entry was extended to cover a newly analyzed chapter**. One previously updated `RG-RT-010` reference was additionally extended within the batch for Chapter 10. No finding is claimed as Microsoft-observed.

### New independently actionable signals

| Signal | Source | Decision / boundary |
| --- | --- | --- |
| **CCOMP-001 — Function-Like Macro Changes Argument Evaluation Semantics** | Ch. 7, §7.7, pp. 182–184 | A macro that masquerades as a function can change operator grouping, duplicate evaluation of side-effectful arguments, or expand into unsafe statement scope. Requires expansion/call-site evidence; does **not** prohibit macros generally. |
| **CCOMP-002 — Required Behavior Executed Only Inside a Debug Assertion** | Ch. 8, §8.2, pp. 191–192 | A required operation embedded in diagnostic assertion evaluation disappears in builds that disable assertions. Distinct from CC-007 (deliberate suppression of a safety check) and RG-RT-015 (missing invariant enforcement). Compare actual supported build modes, not imagined ones. |

### Canonical mappings and new or expanded supporting publications

| Source chapter | Existing canonical signals updated | Diagnostic boundary / important distinction |
| --- | --- | --- |
| **6: Working Classes** | `RG-CS-007` Refused Bequest; `RG-CS-015` Data Class; `AR-005`, `AR-017`, `APSD-003`, `CC-013`, `CC-018` | Substitutability, data-only class with external behavior, overexposed class surface, shared mutable representation, unsupported semantic usage assumptions and temporal order. A class or interface is not wrong solely for having data, setters, or a single implementation. |
| **7: High-Quality Routines** | `RG-CS-001` Long Method; `RG-CS-004` Long Parameter List; `RG-RT-004` Parameter Reassignment; `RG-RT-002` Opaque Expressions; `RG-RT-010` Domain Literals; `CC-022`, `CC-003` | Focus on demonstrable semantic incoherence, implicit mutation and caller burden; chapter's rough numerical size/parameter heuristics are **not** repository-wide thresholds. Macro-specific mechanism is separately recorded as CCOMP-001. |
| **8: Defensive Programming** | `RG-RT-015` Unchecked Internal Invariants; `AR-014`, `RG-RT-022` Exceptions for Routine Branches; `AR-013`, `CC-030`, `SE-002` | Preserve failure distinctions relevant to recovery, enforce input trust boundaries, use assertions for internal assumptions, and avoid meaningless fallback chains. Appropriate correctness-vs-robustness policy depends on the application. Assertion-side-effect mechanism is separately recorded as CCOMP-002. |
| **9: The Pseudocode Programming Process** | `DO-001` — redundant low-value commentary | The author explicitly recommends removing pseudocode-derived comments when they merely repeat obvious operations (§9.3, pp. 230–232). A specific pseudocode-first workflow itself is **not** an Iron Bro code signal. |
| **10: General Issues in Using Variables** | `RG-RT-003` Local Variable Reuse; `RG-RT-021` Ambiguous Error Sentinels; `RG-CS-016` Dead Code; `RG-RT-010` Domain Literals; `AR-015` | Semantic role reuse and hidden value meanings are distinct from simple short-lived variables; potentially duplicated hard-coded values must have the same changeable meaning; unused variables require actual evidence of no supported use. |

**Source locator check:** Each addition refers to the second edition's *printed* chapter, section and page (PDF physical page offset differs). The five reused batch-1 records were `AR-005`, `AR-017`, `CC-013`, `CC-018`, and `AR-015`.

### Rejected interpretations and consolidation decisions

The following **14 conceptual candidate groups** did not warrant independent new IDs:

1. Any class with more than roughly seven members is a bad class — historical cognitive heuristic without a class-specific causal finding.
2. Use inheritance, or avoid inheritance, categorically — require substitutability and actual ownership/extension contracts; Refused Bequest covers the misuse.
3. A data-only DTO must always be made behavioral — intentional data carriers are legitimate; inspect behavior scattered into clients instead.
4. Every public getter/setter violates encapsulation — only unsafe exposure/consumer burden is actionable (AR-017/APSD-003).
5. All routines must be short — source explicitly supports naturally long cohesive routines.
6. More than seven parameters is automatically a defect — caller-facing argument coordination matters; not a numeric gate.
7. A function is bad just because it returns a status — requires ambiguous result or inconsistent failure contract.
8. Every assertion should be enabled in production — deployment contracts and risk differ; CCOMP-002 requires necessary side effects being skipped.
9. Every invalid input must trigger an exception or termination — correctness vs robustness depends on domain; error-handling choice alone is not a signal.
10. Every exception should be caught locally, or every failure thrown — the source frames trade-offs; report actual loss of semantics or misuse of normal control flow.
11. Requiring the Pseudocode Programming Process for every routine — workflow choice, not repository-observable defective code.
12. A variable not initialized next to declaration is automatically unsafe — assess definite assignment, language checking, and real state invariants.
13. Any global or long-lived variable must be removed — scope/risk requires evidence of harmful coupling or unintended state sharing; do not duplicate generic state signals.
14. Late binding is always preferable to early binding (or vice versa) — section 10.6 describes a flexibility/complexity trade-off, not a universal rule.

### Actual Microsoft engineering examples in this book

The following are **specific author-described positive engineering examples**, *not* negative findings or independent observations validated against Microsoft source repositories:

- **Microsoft Word, printed p. 193, Ch. 8 §8.2:** the author says internal invariants are asserted while production error-handling code also responds to those conditions if assertions do not catch them.
- **Microsoft Word, printed p. 205, Ch. 8 §8.6:** the author says debug-mode idle processing periodically checks a document object's integrity to reveal corruption sooner.

These should not populate Iron Bro's production findings/agent report counts, nor alter `reporter: null` or `basis: literature-derived` on any newly authored signal.

### Progress, validation and next handoff

- Chapters **1–10 / 35** analyzed; Chapter 9 contributed attribution but no new independent signal.
- Both new records use distinct `CCOMP-*` IDs, canonical frontmatter, cautious false-positive boundaries, explicit `reporter: null` and second-edition `supportingPublications`.
- Changes are limited to Markdown signal documents and this audit file, without application/database/API edits.
- No confirmed executable CI checks or full local build; a connector-only source/metadata validation is not the same as green CI.
- **Next batch:** chapters **11–15**. Stop here until the user's next `go`. PR must stay **draft** pending full-book audit; no merge without explicit approval.



## Batch 3 — chapters 11–15 (complete)

**Scope and source page boundaries:** Ch. 11 *The Power of Variable Names* (printed pp. 259–290; PDF pp. 296–327), Ch. 12 *Fundamental Data Types* (printed pp. 291–318; PDF pp. 328–355), Ch. 13 *Unusual Data Types* (printed pp. 319–346; PDF pp. 356–383), Ch. 14 *Organizing Straight-Line Code* (printed pp. 347–354; PDF pp. 384–391), Ch. 15 *Using Conditionals* (printed pp. 355–366; PDF pp. 392–403). The complete five-chapter text was inspected in the supplied edition; this pass does not infer implementation evidence from the chapter headings.

**Batch-3 result:** **5 new signals** (`CCOMP-003`–`CCOMP-007`); **3 existing signals substantively enriched** (`CC-022`, `TY-009`, `RG-RT-016`); **18 additional existing signals updated with Supporting Publications only**. Across the 21 distinct existing records touched, 12 received their first `Code Complete` reference and 9 had a previously introduced `Code Complete` locator extended. No book publication was converted to a Microsoft engineering finding or personal reporter attribution.

### New signals — source, specific mechanism, and duplicate boundary

| ID | Source | Independent code-review risk; difference from existing coverage |
| --- | --- | --- |
| `CCOMP-003` — Intermediate Integer Arithmetic Exceeds Its Representation | Ch. 12 §12.2, pp. 293–295 | Integer product or division uses narrower/earlier intermediate arithmetic than the final mathematical result permits. Different from the generic `CC-006` boundary checklist and `CC-015` decimal monetary precision; requires real intermediate range evidence. |
| `CCOMP-004` — Approximate Floating-Point Results Compared as Exact Values | Ch. 12 §12.3, pp. 295–297 | Exact equality is used to decide approximate quantitative agreement across independently rounded computations. Distinguish legitimate exact bit-value comparisons; do not prescribe a universal epsilon. |
| `CCOMP-005` — Text Encoding Contract Changes Silently Between Boundaries | Ch. 12 §12.4, pp. 298–300 | Different implicit decode/encode assumptions cause actual text corruption, byte-boundary truncation or inconsistent transport/storage semantics. Distinct from `API-027`, which concerns normalization of equivalently decoded Unicode identifiers. |
| `CCOMP-006` — Resource Allocation and Release Ownership Is Implicit Across Callers | Ch. 13 §13.2, pp. 325–333 | Unclear transfer, borrow and release responsibility for an explicitly managed allocation or handle. `CC-062` instead requires overlapping independently scheduled owners disposing/using the **same** resource; avoid two reports for one lifetime defect. |
| `CCOMP-007` — Unmarked Switch Fallthrough Creates Hidden Cross-Case Execution | Ch. 15 §15.2, pp. 363–365 | Unexpected or ambiguous case-to-case execution in fallthrough-capable switch syntax. Distinct from `RG-CS-008` (variant dispatch scattered or too complex); explicitly annotated, verified cumulative behavior is allowed. |

### Chapter-by-chapter source-to-catalog coverage

| Chapter / sections | Existing signal outcomes | Reasoning and applicability |
| --- | --- | --- |
| **11, §§11.1–11.2, 11.7** | **`CC-022` enriched** and publisher citation extended | Naming must communicate a real domain role; added diagnostics for count versus index, affirmative boolean meaning, ambiguous flags and double negation. No universal fixed name-length range or ban on conventional loop names. |
| **11, §§11.3–11.6** | `AR-006` publication extended | Consistent nomenclature can prevent contradictory conventions, but Hungarian notation and historical Windows-style prefixes are not mandatory modern standards. |
| **12, §§12.1, 12.7** | `RG-RT-010` and `AR-015` publication extended | Distinguish unexplained literals and independently maintained copies of the same changeable value; the book permits common literal 0 and 1. Do not replace every literal with an unnecessary constant. |
| **12, §12.2** | **New `CCOMP-003`** | Includes both intermediate overflow and unexpectedly early integer truncation; modern handling must honor actual language arithmetic/checked-operation semantics. |
| **12, §12.3** | **New `CCOMP-004`**; `CC-015` given publication | Approximate floating-point comparison differs from exact decimal monetary amounts and rounding policy. |
| **12, §12.4** | **New `CCOMP-005`**; `CC-006` given publication | Conversion across text-representation boundaries versus array/string bounds and off-by-one. Older C string function advice is contextual and not accepted as a modern universal safety fix. |
| **12, §§12.5–12.6** | `TY-006` and `RG-RT-015` given publication | Represent mutually exclusive multi-state values explicitly and check unexpected enumeration states when reachable. This is not a rule that every enum needs an invalid first value. |
| **12, §12.8** | `CC-006` publication includes array indexes | Confirm actual first, middle and last valid indices; avoid recommending the historical `sizeof(array)/sizeof(array[0])` macro for pointer parameters where array length is lost. |
| **12, §12.9** | **`TY-009` substantively enriched** | Domain-distinct values should use meaningfully strong types *when interchangeability causes consequential risk*. Added concrete detection/remediation, plus caveat that C/C++ `typedef` and other structural aliases are not necessarily nominal safeguards. |
| **13, §13.1** | `RG-CS-005` given publication; `RG-CS-004` publication extended | Preserve cohesive groups in value objects or structured parameters; avoid replacing an appropriate narrow signature with an unrelated catch-all bag. |
| **13, §13.2** | **New `CCOMP-006`**; `TY-001` given publication | Pointer ownership and resource lifetime are a distinct diagnostic mechanism; casts that bypass meaningful compiler checks are covered by existing `TY-001`, but safe interop casts are legitimate. |
| **13, §13.3** | **`RG-RT-016` enriched**; `APSD-008`, `CC-016` given publication; `AR-017`, `CC-018` publication extended | Global state creates hidden per-call inputs, aliasing and reentrant/concurrent risks; the new diagnostic explicitly checks a shared global passed as an argument and also accessed ambiently. `APSD-008` covers the giant pseudo-global context; `CC-016` covers overlapping shared-state mutation; `CC-018` covers global initialization-order dependencies. Constant, immutable or correctly scoped globals are legitimate. |
| **14, §§14.1–14.2** | `CC-018` and `CC-022` publication extended; **0 new** | The core is clear program order and declared dependencies, already covered. Simple grouping of related statements is not a standalone inspectable antipattern without a meaningful violation. |
| **15, §15.1** | `CC-005`, `CC-006`, `RG-RT-002`, `RG-RT-011` publication attributed/extended | Confirm missing valid behavior, incorrect boundary equality, truly opaque conditional logic or redundant branches; neither reordering common cases nor preferring a particular `if/else` style is universally necessary. |
| **15, §15.2** | **New `CCOMP-007`**; `RG-CS-008`, `RG-RT-015` given/extended publication | Distinguish accidental case fallthrough from complex duplicated variant dispatch. Missing/default cases require actual domain coverage and runtime/language semantics. |

### Existing-file change inventory

- **Substantively enriched (3):** `CC-022` (boolean/name-role diagnostics), `TY-009` (full domain-primitive detection and remediation), `RG-RT-016` (global aliasing, hidden call input and reentrancy diagnostic).
- **Publication attribution only (18):** `AR-006`, `RG-RT-010`, `AR-015`, `CC-015`, `CC-006`, `RG-CS-005`, `RG-CS-004`, `APSD-008`, `CC-016`, `TY-001`, `AR-017`, `CC-018`, `RG-RT-015`, `RG-CS-008`, `RG-RT-002`, `CC-005`, `TY-006`, `RG-RT-011`.
- Previously present supporting publications were preserved; where this PR had already cited the same book, the source locator was extended rather than adding a duplicate entry. Metadata titles were kept within the supported 300-character length.

### Rejected, consolidated or historically unsuitable ideas

The following **15 conceptual candidates** were reviewed but **not promoted** to new signals:

1. **Every identifier must be 10–16 characters long** (Ch. 11): a historical debugging study is a clue, not a valid global length gate.
2. **Conventional short loop variables are universally unacceptable** (Ch. 11): they can be clear in narrow scopes; the real issue is semantic ambiguity (CC-022).
3. **Hungarian notation or legacy environment-specific prefixes must always be used** (Ch. 11): not a portable modern quality requirement; use actual repository conventions.
4. **All literals other than 0 or 1 must be named** (Ch. 12): only literals with hidden domain meaning or change risk justify RG-RT-010/AR-015.
5. **Every exact floating-point equality is defective** (Ch. 12): exact discrete, sentinel, bit-level and verified-equal values may be intentionally compared.
6. **A constant absolute tolerance is always the remedy for floats** (Ch. 12): tolerance depends on scale, domain and numerical error budget.
7. **Replace every C string operation with `strncpy`** (Ch. 12): historical advice can still produce truncated/non-terminated strings; validate modern bounds-safe APIs and their contracts.
8. **Every enum must reserve its first value as invalid** (Ch. 12): language/runtime exhaustiveness and domain values differ; inspect reachability.
9. **C `sizeof(array)` length macro works on arbitrary pointer parameters** (Ch. 12): an actual pointer argument is not the original array object and may yield the wrong length.
10. **Always create a class instead of a value alias or primitive** (Ch. 12): use the least expensive meaningful domain type; separate readability from nominal enforcement.
11. **Use `auto_ptr` as a modern blanket C++ ownership solution** (Ch. 13): obsolete ownership primitive; prefer current standard library RAII/unique/shared ownership appropriate to the design.
12. **Never use global data** (Ch. 13): immutable configuration, shared constants and deliberate owned global services can be valid.
13. **Always replace all global data with one passed “context” object** (Ch. 13): the source explicitly warns against a giant pseudo-global object; existing APSD-008 covers the mechanism.
14. **Every sequentially ordered operation needs a new signal** (Ch. 14): CC-018 already addresses meaningful hidden preconditions; simple dataflow needs no separate record.
15. **Every switch must be replaced by polymorphism, have a default that throws, or forbid all fallthrough** (Ch. 15): finite closed-variant dispatch and explicit cumulative cases are valid when checked.

### Microsoft provenance and source limitations

In these five chapters the source contains historic **Microsoft Windows naming-convention** discussion (Ch. 11, pp. 275 and 279), language examples, and citations to other literature. The inspected chapters do **not** provide independently substantiated examples of the catalog's newly extracted defects having occurred inside Microsoft's production code. Continue recording **publisher: Microsoft Press**, not “Microsoft-observed finding,” on all new or reused signal source entries.

**Validation scope:** compared the source text/section locators and canonical catalog concepts; verified that all five new files provide complete frontmatter, the five core diagnostic sections and a Microsoft Press source. No complete local checkout/CI build is claimed from the GitHub connector. Recheck branch integration against concurrent PRs prior to merge.

**Next batch:** Ch. **16–20** (*Controlling Loops*, *Unusual Control Structures*, *Table-Driven Methods*, *General Control Issues*, *The Software-Quality Landscape*). Stop after this batch and await `go`. Keep PR #69 draft until full-book review.



## Batch 4 — chapters 16–20 (complete)

**Verified source and page scope:** Ch. 16 *Controlling Loops* (printed pp. 367–389), Ch. 17 *Unusual Control Structures* (pp. 391–410), Ch. 18 *Table-Driven Methods* (pp. 411–430), Ch. 19 *General Control Issues* (pp. 431–460), Ch. 20 *The Software-Quality Landscape* (pp. 463–477). The complete substantive chapter text, examples, checklists and summaries were inspected from the supplied second-edition PDF. Unnumbered blank and part-divider pages were also checked for chapter boundaries.

**Batch-4 result:** **4 genuinely new signals** (`CCOMP-008`–`CCOMP-011`), **1 existing signal substantively enriched** (`CC-023`), and **11 additional existing signals given or extended exact supporting-publication locators**. Thus **12 distinct existing records were modified** during this batch; **6** were first attributed to *Code Complete* and **6** already had a single Code Complete citation whose source scope was extended. No Microsoft enterprise code finding was created.

### New records and semantic deduplication

| Signal | Printed source | Independently inspectable mechanism / canonical boundary |
| --- | --- | --- |
| **`CCOMP-008` — Loop Control Variable Reassigned to Force Termination** | Ch. 16 §16.2, pp. 377–378 | Assigning a magic exit value to a loop's induction index hides the termination contract and can invalidate increment/post-loop semantics. Distinct from generic **`CC-006`** off-by-one boundary defects or **`RG-RT-012`** redundant boolean flags. Do not flag legitimate skip-ahead cursors. |
| **`CCOMP-009` — Recursive Traversal Lacks a Viable Termination or Depth Bound** | Ch. 17 §17.2, pp. 395–397 | Uncontrolled revisits/cycles and supported input depths that can exhaust call stacks require specific recursive call-path analysis, visited-state or progress evidence, and actual runtime limits. Bounded recursion is valid; **`REL-006`** addresses persistent-state growth instead. |
| **`CCOMP-010` — Guard Condition Uses Eager Evaluation Instead of Required Short-Circuiting** | Ch. 19 §19.1, pp. 437–440 | A purported guard (e.g. `denominator != 0`) does not prevent unsafe operand evaluation when `&` is used instead of a guaranteed short-circuit operator in the actual language. Distinct from **`RG-RT-002`** expression readability and **`CC-006`** general boundary failures. |
| **`CCOMP-011` — Reference Identity Compared Where Value Equality Is Required** | Ch. 19 §19.1, p. 443 | Production branching or matching uses reference identity where the contract requires value equality (Java `==` vs `.equals` example). **`TE-036`** covers a deficient *test oracle*, not general production comparison; **`CCOMP-004`** addresses floating-point approximate equivalence. |

### Existing catalog mapping by chapter

| Source | Existing signal result | Assessment |
| --- | --- | --- |
| **16 §16.2, pp. 375–376** | **`CC-047`** — Supporting Publications only | An empty statement masquerading as a loop body is already documented. Intentional polling/draining is excluded; do not manufacture a new blanket rule against empty bodies. |
| **16 §§16.2, 16.4, pp. 377–389** | **`CC-006`** — citation expanded | Off-by-one, wrong final-index semantics, mismatched loop/array bounds and failure to terminate at real boundaries are already a broader canonical problem. The magic-reassigned-induction-variable mechanism requires separate **CCOMP-008** diagnostics. |
| **16 §16.2, pp. 379–380** | **`RG-RT-012`** — Supporting Publications only | A mutable boolean that merely emulates `break` can add unnecessary indirection; legitimate state/results are not redundant flags. |
| **16 §16.2, pp. 382–384** | **`CC-022`** — citation expanded | Index cross-talk from reused or ambiguous names, especially nested loops. Scope-local `i` in trivial loops remains valid. |
| **17 §17.1, pp. 391–393; 19 §19.4, pp. 445–454** | **`RG-RT-013`** — Supporting Publications only | Guard clauses and other structural changes can expose the nominal path; neither multiple returns nor nesting are categorically forbidden. |
| **17 §17.2, pp. 397–398; 18 §§18.1–18.2, pp. 411–422** | **`RG-RT-005`** — Supporting Publications only | An unnecessarily elaborate algorithm can often be replaced by a simpler behaviorally equivalent loop/table; actual algorithm constraints matter. Unbounded recursion itself is more precisely **CCOMP-009**. |
| **17 §17.3, pp. 399–405** | **`REL-001`** — Supporting Publications only | Shared cleanup paths can prevent resources being skipped on error exits. The author's conditional defense of forward `goto` for cleanup is **not** a universal ban/requirement for `goto`; modern `finally`/RAII/defer equivalents may suffice. |
| **18 §§18.1–18.2, pp. 411–422** | **`RG-CS-008`**, **`AR-015`** — citations expanded | Dispersed switch policies or multiple independently edited decision rules can legitimately be consolidated in tables. One simple switch can be clearer than a table, and tables carrying distinct change drivers should not be over-consolidated. |
| **18 §18.4, pp. 426–429** | **`CC-006`** — citation expanded | Stair-step/threshold lookups require accurate ordering and boundary inclusivity. Specific wrong thresholds are implementation defects supported by the existing boundary-behavior signal, not new kinds of signals. |
| **19 §19.1, pp. 431–440** | **`CC-022`**, **`RG-RT-011`**, **`RG-RT-002`**, **`CC-006`** — citation expanded | Clear boolean roles, appropriately simplified predicates, actual guard semantics and boundary correctness are already in the catalog; short-circuit guarding that fails due to *operator evaluation semantics* is separately **CCOMP-010**. |
| **19 §19.3, pp. 444–445** | **`CC-047`** — citation expanded | Intentional empty/null statements are not a finding until their binding hides unintended execution or broken termination. |
| **19 §19.4, pp. 445–454** | **`RG-RT-013`** — citation expanded | Excessive conditional nesting already has an actionable causal model. The numerical nesting threshold mentioned in Ch. 19 is a heuristic, not a strict code-quality failure rule. |
| **20 §§20.2–20.4, pp. 466–473** | **`CC-023` substantively enriched** | Added a source-backed diagnostic note: for consequential behavior, evaluate complementary verification (tests, static/contract checks, review of critical assumptions and relevant integration checks) and actual residual risk. Passing one QA gate is not proof that every failure class is protected; formal inspections are not mandatory for all repositories. |

**Chapters with no new IDs:** Ch. **18** and Ch. **20**. Both were analyzed and yielded source-backed consolidation into existing records, not skipped. Existing-file inventory, distinct by path:

- **Substantive enrichment (1):** `CC-023`.
- **Supporting Publications only (11):** `CC-006`, `CC-022`, `CC-047`, `RG-RT-012`, `RG-RT-013`, `RG-RT-005`, `REL-001`, `RG-CS-008`, `AR-015`, `RG-RT-011`, `RG-RT-002`.

### Rejected or consolidated candidate interpretations (14 conceptual groups)

1. **Always use `for` rather than `while` or vice versa** (Ch. 16): appropriate loop form depends on exit and iteration semantics; no independently bad source construct.
2. **Ban all `break` or `continue` statements** (Ch. 16): legitimate local exits reduce nesting; report real ambiguous control flow or broken behavior instead.
3. **Every loop requires a safety counter** (Ch. 16): counters add complexity; use a bounded-work contract when supported inputs and resource risks require it.
4. **An ordinary short loop using `i` is necessarily a naming defect** (Ch. 16): CC-022 requires demonstrable semantic ambiguity or cross-talk.
5. **Prohibit all multiple returns or enforce one return per routine** (Ch. 17): guard returns can clarify validated unhappy paths; RG-RT-013 already addresses buried success paths.
6. **Ban all recursion and replace it with iteration** (Ch. 17): natural bounded recursion is valid; CCOMP-009 needs reachable infinite/deep behavior.
7. **Every recursive factorial is an independent signal** (Ch. 17): it is a context-dependent algorithm choice; RG-RT-005 covers demonstrably unnecessary complexity.
8. **Treat any `goto` as a code-quality finding** (Ch. 17): author considers structured cleanup use legitimate in constrained languages; focus on actual resource leaks, hidden control flow or incorrect refactoring.
9. **All conditional dispatch must become a lookup table** (Ch. 18): tables improve some complex/stable mappings but can overengineer small, clear branches; RG-CS-008 covers problematic variant dispatch.
10. **Every boundary/threshold lookup needs its own signal** (Ch. 18): CC-006 already describes demonstrated missed endpoints, incorrect inclusivity and index ranges.
11. **Every boolean test should be split into functions or parentheses** (Ch. 19): clarity and semantics depend on complexity; RG-RT-002 already covers opaque expressions; harmless simple predicates need no rewrite.
12. **Ban all intentionally empty bodies** (Ch. 19): CC-047 differentiates a hidden binding mistake from explicit intentional no-op behavior.
13. **Enforce an absolute cyclomatic-complexity maximum or hard nesting depth** (Ch. 19): the book explicitly calls McCabe counts a warning indicator, not an inflexible limit (pp. 458–459).
14. **Require formal inspections and a fixed number of QA activities for every repository** (Ch. 20): evidence favors complementary techniques, but the actionable condition is a specific high-risk behavior with inadequate effective verification, not compliance with a process quota.

### Explicit Microsoft-attribution evidence in this batch

- **Printed p. 473, Ch. 20 §20.3 (as a historical study):** McConnell reports that *Microsoft's applications division* found a comparatively lower cost to detect and fix a defect through code inspection than through testing (three staff-hours vs twelve; citing Moore 1992). This is a **reported historical quality-engineering measurement**, not independent evidence of a specified recurring antipattern observed inside a Microsoft production repository, not modern performance data, and not an Iron Bro signal finding. It can be preserved in source notes but must **not** alter `reporter`, `basis` or consent-based confirmation counts.
- **Printed p. 380, Ch. 16 §16.2:** a New York City telephone outage is described with an additional `break` as its purported cause, citing Software Engineering Notes (1990). It is a historical example, **not a Microsoft incident**. The case can motivate control-flow investigation but should not be stored as a validated company-specific finding without the primary report.

**Progress:** chapters **1–20 of 35** analyzed. All four new records include a specific relevant source locator, actionable detection/remediation, contextual exceptions, `source: ai`, `basis: literature-derived`, `reporter: null`. Same draft PR. No CI success claim without actual checks.

**Next batch:** chapters **21–25** (*Collaborative Construction*, *Developer Testing*, *Debugging*, *Refactoring*, *Code-Tuning Strategies*). Stop pending user's next `go`.


## Batch 5 — chapters 21–25 (complete)

**Source:** Steve McConnell, *Code Complete*, 2nd edition (Microsoft Press, 2004), PDF supplied by the user. Printed-page boundaries: Ch. 21 *Collaborative Construction* (479–497); Ch. 22 *Developer Testing* (499–533); Ch. 23 *Debugging* (535–562); Ch. 24 *Refactoring* (563–585); Ch. 25 *Code-Tuning Strategies* (587–608). The chapters were read from the supplied source, with rendered verification of diagnostic examples on printed pp. 511 and 599 and other source pages.

**Outcome:** **4 new signals**, **0 existing signal bodies substantively rewritten**, **51 distinct pre-existing signals updated with book references only**. Of those 51 existing records, **29 received a Code Complete citation for the first time** and **22 had their already-present book citation extended**. The same book is not inserted as duplicate publication entries. **20 conceptual candidates rejected or consolidated** below. The 4 new files and 51 modified signal documents are on the same draft PR, without changes to application code or statistics.

### New independent signals

| ID | Source | Diagnostic distinction |
| --- | --- | --- |
| **CCOMP-012 — Branch Coverage Masks Untested Definition-Use Combinations** | Ch. 22 §22.3, printed pp. 509–512 | Test cases execute true/false branches but fail to cover important *reachable* combinations of value definitions and downstream uses; review a feasible data-flow matrix. Unlike TE-015 (metric gaming) or TE-017 (negative/boundary omissions), branch coverage can be genuine but insufficient. |
| **CCOMP-013 — Performance-Driven Code Complexity Lacks Representative Measurement** | Ch. 25 §§25.2,25.4–25.6, pp. 591–596,603–606 | Performance-motivated complexity imposes real maintenance or correctness costs without representative measurement of a meaningful hotspot or benefit. Must confirm optimization intent and supported workload. Distinct from specialized existing PERF-004, CC-044 and CC-064. |
| **CCOMP-014 — Hot-Path Traversal Order Defeats Proven Data Locality** | Ch. 25 §25.3, p. 599 | Inner-loop access repeatedly crosses actual nonlocal rows/pages despite a safe equivalent locality-aware traversal. Requires confirmed storage layout, hot-path/workload evidence and valid operation-order independence; no unconditional row-major policy. |
| **CCOMP-015 — Caller-Side Setup and Takedown Ceremony Hides an Operation's Real Contract** | Ch. 24 §24.2, pp. 568–569 | Routine clients repeatedly construct temporary wrappers, copy fields, invoke operations, copy results back and tear down solely to adapt a misaligned signature. This differs from long parameter lists (RG-CS-004), hidden operation order (CC-018) and resource ownership (CCOMP-006). The book explicitly allows either parameter shape when its abstraction is justified. |

### Chapter-by-chapter decisions and supporting publications

| Chapter | New records | Existing canonical coverage and direct source evidence | Additional decision |
| --- | --- | --- | --- |
| **21 — Collaborative Construction** | **0** | CC-023 gained Ch. 21 §21.3 pp. 485–491 attribution for meaningful complementary inspections and risk protection | Pair programming, mandatory inspection roles, meeting sizes and process statistics are not automatically repository-visible code defects. The book favors independent checking but does not justify a blanket new code-smell ID for absence of a formal review meeting. |
| **22 — Developer Testing** | **CCOMP-012** | CC-023, TE-006, TE-007, TE-008, TE-015, TE-017, TE-021, TE-023, TE-030 receive/extend relevant Ch. 22 citations (testing architecture, coverage instrumentation, real boundary/invalid scenarios, regression repeatability, credible expected outcomes and fixtures). | The pp. 509–512 example demonstrates four feasible definition/use combinations even when two tests have executed every branch. Not every Cartesian-product combination is meaningful or feasible. |
| **23 — Debugging** | **0** | CC-037 (root cause/fix verification), CC-022 (easily confused identifiers), TY-011 (unjustified compiler-warning suppression), AR-013 (symptom-fixing fallback instead of investigating the broken invariant), each cited to the exact relevant Ch. 23 section. | Debugging by guessing, verbalizing the problem, debugger use, reproducing a failure, and studying a defect are investigative activities, not independent code smells without a recurring code-level cause. |
| **24 — Refactoring** | **CCOMP-015** | Numerous existing Refactoring.Guru, architecture, clean-code and types records were cited to §§24.2–24.3 (pp. 565–579): duplication, long methods, low cohesion, inconsistent interfaces, parameter burdens, change coupling, feature envy, primitive misuse, unnecessary middlemen, low-value abstractions, unsafe exposed state, speculative code, redundant flags, misleading naming, query side effects, and mismatched associations. CC-037 cites §24.4 for behavior-preserving verification. | Many refactorings directly address existing signals, so no second ID for each technique; author's 2004 categorical preferences (e.g. all public members are bad) must remain contextual. |
| **25 — Code-Tuning Strategies** | **CCOMP-013, CCOMP-014** | DB-005 citation added for the pp. 601 example: an unindexed table was the actual reason for slow queries, not an inherently slow algorithm. | Avoid universal microbenchmark claims or fixed operation costs derived from the 2004 tables; source §§25.2–25.6 makes profiling and *measuring each change* central to tuning decisions. |

### Exact existing-file inventory (Supporting Publications only)

- **Architecture and clean-code (8):** `signals/architecture/AR-005.md`, `signals/architecture/AR-013.md`, `signals/architecture/AR-015.md`, `signals/architecture/AR-017.md`, `signals/clean-code/CC-019.md`, `signals/clean-code/CC-022.md`, `signals/clean-code/CC-023.md`, `signals/clean-code/CC-037.md`.
- **Refactoring.Guru code smells (17):** `signals/refactoring-guru/code-smells/bloaters/data-clumps.md`, `signals/refactoring-guru/code-smells/bloaters/long-method.md`, `signals/refactoring-guru/code-smells/bloaters/long-parameter-list.md`, `signals/refactoring-guru/code-smells/bloaters/primitive-obsession.md`, `signals/refactoring-guru/code-smells/change-preventers/divergent-change.md`, `signals/refactoring-guru/code-smells/change-preventers/parallel-inheritance-hierarchies.md`, `signals/refactoring-guru/code-smells/change-preventers/shotgun-surgery.md`, `signals/refactoring-guru/code-smells/couplers/feature-envy.md`, `signals/refactoring-guru/code-smells/couplers/inappropriate-intimacy.md`, `signals/refactoring-guru/code-smells/couplers/middle-man.md`, `signals/refactoring-guru/code-smells/dispensables/comments.md`, `signals/refactoring-guru/code-smells/dispensables/dead-code.md`, `signals/refactoring-guru/code-smells/dispensables/duplicate-code.md`, `signals/refactoring-guru/code-smells/dispensables/lazy-class.md`, `signals/refactoring-guru/code-smells/dispensables/speculative-generality.md`, `signals/refactoring-guru/code-smells/object-orientation-abusers/refused-bequest.md`, `signals/refactoring-guru/code-smells/object-orientation-abusers/switch-statements.md`.
- **Refactoring.Guru techniques (14):** `signals/refactoring-guru/refactoring-techniques/composing-methods/opaque-complex-expressions.md`, `signals/refactoring-guru/refactoring-techniques/composing-methods/parameter-reassignment-hides-input.md`, `signals/refactoring-guru/refactoring-techniques/composing-methods/reused-local-variable-for-unrelated-values.md`, `signals/refactoring-guru/refactoring-techniques/composing-methods/unnecessarily-complex-algorithm.md`, `signals/refactoring-guru/refactoring-techniques/composing-methods/unnecessary-method-indirection.md`, `signals/refactoring-guru/refactoring-techniques/organizing-data/association-direction-misaligned-with-use.md`, `signals/refactoring-guru/refactoring-techniques/organizing-data/unexplained-domain-literals.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/redundant-conditional-structure.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/redundant-control-flags.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/repeated-null-specific-behavior.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/hidden-call-time-dependencies.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/misleading-operation-names.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/mutable-fields-with-invariant-lifecycle.md`, `signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/query-methods-with-hidden-mutations.md`.
- **Testing (8):** `signals/testing/TE-006.md`, `signals/testing/TE-007.md`, `signals/testing/TE-008.md`, `signals/testing/TE-015.md`, `signals/testing/TE-017.md`, `signals/testing/TE-021.md`, `signals/testing/TE-023.md`, `signals/testing/TE-030.md`.
- **Types, database and design (4):** `signals/database/DB-005.md`, `signals/philosophy-software-design/APSD-008.md`, `signals/types/TY-009.md`, `signals/types/TY-011.md`.

Every existing-file change in this fifth batch is a bibliography entry addition or extension, **not** a substantive rewrite of that record. No record received the book citation merely because it shares a broad chapter theme: each corresponding issue or technique is directly described in the relevant cited section. Chapters 21 and 23 yielded no distinct new ID, but produced legitimate source attribution.

### Rejected or consolidated proposals (20)

1. **Mandate pair programming for all development** (Ch. 21) — collaboration is a practice, with legitimate alternatives and no single code-level cause.
2. **Demand a fixed three-to-six-person formal inspection for every change** (Ch. 21) — historical role/meeting advice is not a general code-review signal.
3. **Use the number of code-review defects as developer performance telemetry** (Ch. 21) — author warns against confusing review outcomes with employee assessment; not a new source-code smell.
4. **Treat all code without a synchronous group review as defective** (Ch. 21) — other credible quality techniques can provide equivalent protection; CC-023 handles specific consequential coverage risk.
5. **Require test-first development for every function** (Ch. 22) — supported practice, not a universally defective absence.
6. **Treat 100% branch/line execution as proof of correctness** (Ch. 22) — refuted by the source; TE-015 and CCOMP-012 separate metric misuse from missing feasible data-flow pairs.
7. **Exhaustively test all cross-products of branch conditions** (Ch. 22) — analyze *reachable and consequential* combinations, not infeasible or equivalent paths.
8. **Declare every missing invalid-input case a new signal** (Ch. 22) — TE-017 and CC-006 already cover meaningful invalid/boundary behavior.
9. **Require a specific testing tool, randomized fuzz engine or test-data harness** (Ch. 22) — mechanisms and available safeguards vary by repository; use TE-006/TE-007/TE-021 when a concrete assurance gap is established.
10. **Turn generic debug habits, debugger preference or speculative diagnostic steps into code-smell IDs** (Ch. 23) — process advice without a repository-observable structural cause.
11. **Assume that every compiler warning proves a production defect** (Ch. 23) — warnings require investigation; TY-011 specifically concerns unjustified suppression of meaningful guarantees.
12. **Treat any hotfix without a broad architectural redesign as symptom masking** (Ch. 23) — corrections must fit the verified cause; AR-013 applies only to actual invariant-masking guards.
13. **Demand refactoring on every edit to working legacy code** (Ch. 24) — change risk, compatibility and maintenance cost may justify leaving stable code alone.
14. **Enforce historical code-smell heuristics as fixed thresholds** (Ch. 24) — cohesive long routines, useful small classes or public value fields can be appropriate.
15. **Replace every switch, inheritance relationship or data carrier by a new hierarchy** (Ch. 24) — code-review evidence must establish real variation/contract failure; existing RG-CS coverage suffices.
16. **Assume any setup-call-takedown sequence is bad** (Ch. 24) — FFI, transactional staging and resource protocols may require it; CCOMP-015 requires repeated, unnecessary signature ceremony.
17. **Always refactor rather than rewrite (or always rewrite rather than refactor)** (Ch. 24) — source explicitly weighs both options; no universal method requirement.
18. **Shorter source code must execute faster** (Ch. 25) — author refutes this; runtime/compiler evidence matters more than line count.
19. **Treat measured 2004 operation-cost tables as universally current in modern runtimes** (Ch. 25) — architecture, optimization settings and compilers have changed; no transferable absolute timings.
20. **Always reorder nested loops to use rows first or optimize any code without benchmarking** (Ch. 25) — storage layouts and side effects differ; CCOMP-013/014 require actual cost, representative measurement and safe behavior.

### Publisher versus observed Microsoft findings

**Microsoft Press is the publisher, not an empirical reporter for these signals.** The chapters include examples using Microsoft-branded languages/development environments and research from multiple organizations. None of those passages establishes a specific recurring source-code defect observed in Microsoft's production codebase. No Microsoft reporter, basis change or observed-finding tally was recorded.

### Validation and next handoff

- Book analysis progress: **25 / 35 numbered chapters** (71.4%). Numbered chapters 21–25 were examined individually and are marked analyzed above, including chapters producing zero new IDs.
- New signal files have stable `CCOMP-012` through `CCOMP-015` IDs, appropriate categories, `source: ai`, `basis: literature-derived`, `reporter: null`, detailed Problem/Consequences/Detection/Remediation/Exceptions and one relevant *Code Complete* publication each.
- Existing-file citations were updated in place, retaining canonical IDs and other publications. No live code, API, database or agent metrics changed.
- The PR stays **draft** on base `master`. A connector-level metadata/source audit is not equivalent to executable validation; **CI remains unverified**.
- **Next batch:** Chapters **26–30** (*Code-Tuning Techniques*, *How Program Size Affects Construction*, *Managing Construction*, *Integration*, *Programming Tools*). Stop here until the user's next `go`. Do not merge without explicit approval.


## Batch 6 — chapters 26–30 (complete)

**Source and printed page boundaries:** Ch. 26 *Code-Tuning Techniques* (pp. 609–645), Ch. 27 *How Program Size Affects Construction* (pp. 649–660), Ch. 28 *Managing Construction* (pp. 661–688), Ch. 29 *Integration* (pp. 689–708), Ch. 30 *Programming Tools* (pp. 709–725). All five chapters were extracted from the exact user-supplied second-edition PDF and reviewed section by section; significant printed pages in the supplied PDF were additionally rendered for inspection (618, 621, 665, 703, 716, 717). Reference page numbers here are printed book pages, not zero-indexed PDF pages.

**Batch 6 outcome:** **4 genuinely new signals** (`CCOMP-016`–`CCOMP-019`), **3 existing signals substantively enriched** (`CI-004`, `CI-006`, `CI-007`), **17 further existing signals updated with a Code Complete Supporting Publication only**. In total **20 distinct existing signal documents** were touched. **18 candidate generalizations rejected or consolidated** (see below). No changes were made to applications, databases or consent-based findings.

### New signals: evidence, boundaries and actionability

| Signal | Book source | Recurring, observable defect and semantic boundary |
| --- | --- | --- |
| **CCOMP-016 — Loop Fusion Violates a Required Cross-Iteration Execution Order** | Ch. 26 §26.2, pp. 617–618 | Merging two full passes into a single interleaved loop can execute B(i) before necessary A(j) work on other elements and change the phase-completion contract. Requires evidence of a reachable dependency, side effect or order guarantee. Different from CCOMP-014 (data locality) and CC-037 (unverified refactor generally). |
| **CCOMP-017 — Validated Source Revision Differs from Packaged or Released Revision** | Ch. 28 §28.2, pp. 664–665 | Tested code can be an *old revision* while the artifact is built/shipped from a changed revision. Inspect the exact immutable source/artifact identity through testing, packaging and deployment; distinct from CI-010 (same-revision tool/environment variation) and CI-019 (routinely ignored red gate). |
| **CCOMP-018 — Incomplete Build Dependency Graph Produces Stale Artifacts** | Ch. 30 §30.3, pp. 716–717 | An input affecting the generated target is absent from build invalidation/dependency keys, allowing obsolete object files or packages to be reused. Requires a real output-affecting omitted edge or clean-vs-incremental discrepancy. Different from CI-004 (too-wide build scope), CI-007 (missing task orchestration), TL-002 (fixed file enumeration). |
| **CCOMP-019 — Invariant Hot-Loop Work Recomputed Despite Measured Reuse Opportunity** | Ch. 26 §§26.2–26.3, pp. 620–621, 626–627 | Critical loop repeatedly performs costly computation/lookup that is truly invariant and not already optimized away. Confirm actual hotspot and semantic stability; cheap expressions and intentional per-iteration effects do not qualify. Different from PERF-002 (request-level shared content) and PERF-004 (unhelpful cache maintenance). |

The remediation and Detection sections of each new signal include true/false-positive gates, relevant compiler/runtime semantics, meaningful test inputs and explicit alternatives. All four have `source: ai`, `basis: literature-derived`, `reporter: null` and a single precise Microsoft Press publication.

### Source-to-catalog decisions for all five chapters

| Chapter and source | Canonical outcomes | Reasoning / legitimate limits |
| --- | --- | --- |
| **26 §26.1, pp. 610–615** | **CC-064** cited (early exit when result already known); **RG-RT-002** cited where expression opacity materially obscures decisions; **CCOMP-013** publication extended across Ch. 26. | Condition ordering, `case` versus `if` and loop optimizations differ by language/runtime. A 2004 table of timings is not a portable 2026 performance contract. No unconditional signal against a given expression form. |
| **26 §26.2, pp. 616–623** | **New CCOMP-016**, **new CCOMP-019** (with §26.3); **CC-006** cited for unrolled-loop remainders and sentinel array bounds; **AR-015** cited for independently maintained duplicate unswitched loops; **CC-019** cited for clear operation-level values. | Unswitching duplicates loop definitions, fusion may reorder dependencies, unrolling needs tail cases, and a sentinel needs safe extra storage and restoration. These are *distinct* risks; do not report absent evidence. |
| **26 §26.3, pp. 624–629** | **PERF-004** cited (cache cost versus reuse); **new CCOMP-019**; related existing **CCOMP-013** citation extended. | Repeated invariant array access may be hoisted, but runtime/JIT may already remove its cost; cached results require actual reuse. Array representation and access order are layout-dependent. |
| **26 §§26.4–26.7, pp. 630–645** | **RG-RT-005** and **RG-RT-002** cited for simplification/alternatives; **CCOMP-013** citation extended (measure performance after every proposed tuning). | The source repeatedly reports transformations that regress on a given language/compiler. Reducing arithmetic operation count, inlining, using assembly, loop unrolling and eager caching are techniques to **measure**, not universal quality standards. |
| **27 §§27.1–27.5, pp. 649–660** | **No new or existing signal amended.** | The chapter addresses team communication complexity, project-size effects on error distribution, productivity and process allocation. Historical project/team statistical trends are not a repeated *source-visible implementation decision* under the Iron Bro contract. Inference from repository size alone is not sufficient. |
| **28 §§28.1–28.2, pp. 661–670** | **New CCOMP-017**; **CI-010** cited for compiler/linker/library version tracking; **TL-009** cited for repeatable machine setup; **GH-004** cited for revision rationale in version history. | Source distinguishes old-tested/new-modified code and advocates proportionate configuration management. A formal change-control board, strict manager-selected coding style and particular VCS models are not mandatory. |
| **28 §§28.3–28.6, pp. 671–688** | **No additional signals.** | Schedule estimates, staffing, measurement incentives and management practices are not independently inspectable *bad code* signals unless a specific existing implementation contract is shown broken. |
| **29 §§29.1–29.3, pp. 689–702** | **TE-024** cited (unverified assembly and inter-component integration); no new ID. | Phased integration and excessive isolated component testing can hide interface defects, but integration order and stubs are contextual, and TE-024 already covers a specific unverified composition path. |
| **29 §29.4, pp. 702–706** | **TE-024** and **CI-019** cited (meaningful smoke test of assembled product; repair broken required integration baseline). | Automated end-to-end smoke verification need not replace deeper tests; daily cadence is a historical target, not an unconditional modern gate. Do not add a duplicate “missing smoke test” signal when TE-024 precisely covers the consequential path. |
| **30 §§30.1–30.2, pp. 709–715** | **No new signals.** | IDE/editor, refactoring utilities and static analysis tools are valuable but a missing preferred tool or compiler warning alone is not automatically a recurring code defect. Existing tooling signals address demonstrated process/implementation risks. |
| **30 §30.3, pp. 716–720** | **New CCOMP-018**; **CI-007** enriched to distinguish missing dependency edges; **CI-004** enriched with a full-build exception; **CI-006** enriched with a measured end-to-end strategy comparison; **CI-001**, **TE-007** cited for automated build feedback/coverage tooling. | A dependency-aware graph can save rebuilds, but the book's Microsoft Word group found a full rebuild faster than dependency checking in a specific environment (p. 717). Exact full-versus-incremental behavior must be *measured*, never assumed. |
| **30 §§30.4–30.6, pp. 720–725** | **TL-004** cited (standard capabilities versus justified custom automation); **TE-037** cited to the separate rate-calculation checking-tool example (p. 722). | Custom tools can be valuable for repeated, narrowly defined validation; GUI tooling, code generation and vendors' grand promises are not universal requirements or code smells. An independently written checker still requires an independently valid expected-result oracle. |

### Existing signals modified — exact batch inventory

- **Substantively enriched (3):** `CI-004`, `CI-006`, `CI-007`. CI-004 explicitly permits a *measured* efficient full build; CI-006 adds representative end-to-end measurements, warm/cold comparisons and caveats about extrapolating the Microsoft Word example; CI-007 distinguishes missing orchestration from stale artifacts due to omitted build dependencies (CCOMP-018).
- **Supporting Publications only (17):** `AR-015`, `CI-001`, `CI-010`, `CI-019`, `CC-006`, `CC-019`, `CC-064`, `CCOMP-013`, `GH-004`, `PERF-004`, `RG-RT-002`, `RG-RT-005`, `TE-007`, `TE-024`, `TE-037`, `TL-004`, `TL-009`. Existing citations to Code Complete were **extended in place** rather than duplicated, and other publications and existing signal IDs were preserved.

### Rejected or consolidated interpretations (18)

1. **Every test in a hot loop should be moved outside** (Ch. 26): a branch may depend on iteration state, and modern compiler optimizations may make manual unswitching a loss (CCOMP-013).
2. **Loop fusion always improves performance or is always safe** (Ch. 26): a required inter-element/phase dependency can break after fusion (CCOMP-016).
3. **Every loop-invariant-looking source expression is a performance problem** (Ch. 26): measure actual work; compilers/JITs may hoist it (CCOMP-019).
4. **Aggressively unroll every loop** (Ch. 26): code grows, remainder handling can fail (CC-006), and gains vary by runtime.
5. **Use sentinel arrays without spare storage or cleanup safeguards** (Ch. 26): the extra slot and state handling are essential to the author's example; guard actual bounds (CC-006).
6. **A cache always speeds up expensive calculations** (Ch. 26): entry cost, hit ratio, memory and invalidation can make it worse (PERF-004).
7. **Replace system math routines with bit tricks or imprecise integer approximations by default** (Ch. 26): accuracy, domain and platform constraints matter; measurements are historical.
8. **Assembly or manual inlining is always faster** (Ch. 26): compiler and hardware performance is context-dependent (CCOMP-013).
9. **Use a fixed lines-of-code or team-size limit as a repository-wide code defect** (Ch. 27): chapter studies project coordination, not an inspectable source defect.
10. **Enforce a formal configuration-control board for every repository** (Ch. 28): process formality should scale with team/project risk.
11. **Any change after a green test is automatically an untested release** (Ch. 28): CCOMP-017 requires that an artifact from the later content is actually promoted without equivalent revalidation.
12. **Mandatory manager-selected coding standards or absolute measurement targets** (Ch. 28): the author explicitly warns about rigid imposed standards and measurement incentives.
13. **Every project must fully build and smoke test exactly once per day** (Ch. 29): cadence and gate layering depend on project needs and ability to verify real composition (TE-024).
14. **Every isolated component needs a custom integration stub suite** (Ch. 29): stubs are scaffolding and can themselves be misleading; prove a real untested composition contract.
15. **Always use pure top-down or bottom-up integration** (Ch. 29): author treats the named integration approaches as contextual heuristics, not strict procedures.
16. **Every clean/full build is wasteful compared with incremental rebuilds** (Ch. 30): author documents the opposite in Microsoft's historical Word environment; compare strategy end-to-end (CI-006).
17. **Every code generator emits unusable code that must be handwritten** (Ch. 30): generated code may be intentionally disposable or appropriate for prototypes and boilerplate; inspect the actual maintenance contract.
18. **Owning a particular IDE, debugger, lint tool or custom script is a quality signal by itself** (Ch. 30): tools are means to meet concrete validation/workflow needs, not compulsory brands.

### Microsoft attribution: factual historical practices, not product findings

These passages explicitly refer to Microsoft engineering groups, but **none demonstrates a specific bad-code incident qualifying as a Microsoft-observed Iron Bro finding**:

- **Ch. 28 §28.2, printed p. 668:** author cites Moore (1992) saying Microsoft applications division regarded proprietary version-control tooling as a competitive advantage.
- **Ch. 29 §29.4, printed pp. 704–706:** historical descriptions of an NT build group, high-profile Microsoft developers responding when their build breaks, and the Windows 2000 team's daily integration builds.
- **Ch. 30 §30.3, printed p. 717:** Microsoft Word group's full rebuild reportedly outperformed expensive dependency analysis in that historical setup, with a reported complete rebuild time of about 13 minutes. This is *not* proof that full builds always win, or that the Word team had missing build dependencies.

All relevant signals attribute Steve McConnell's book through Microsoft Press; no real-world finding/reporter profile or observation counts were added.

### Validation scope and handoff

- **30 / 35 chapters** of the original book reviewed; chapter 27 produced **zero new signals and zero citations**, and chapter 29 produced **zero new signals** but meaningful existing-catalog references.
- Four newly authored records include canonical YAML metadata, five required practical diagnostic sections, source-specific Supporting Publications, legitimate exceptions and comparison against existing nearby signals.
- No executable CI checks or local full repository validation were confirmed from connector access. Before merge, verify catalog schema and the combined PR diff against concurrently merged content branches. Keep PR **draft**.
- **Next batch:** chapters **31–35**, then perform the separate **final comprehensive source/metadata/overlap audit** requested by the book workflow. Stop pending user's next `go`. No merge without explicit approval.


## Batch 7 — chapters 31–35 (complete)

**Book source:** Steve McConnell, *Code Complete* (2nd edition, Microsoft Press, 2004), supplied PDF. Printed pages: Chapter 31 *Layout and Style* (pp. 729–775), Chapter 32 *Self-Documenting Code* (pp. 777–817), Chapter 33 *Personal Character* (pp. 819–835), Chapter 34 *Themes in Software Craftsmanship* (pp. 837–853), Chapter 35 *Where to Find More Information* (pp. 855–862). The five chapters were read directly from the source, including the examples on printed pp. 732–733, 759–760, 788, 797, 800, 826–827, 848–849 and 851.

**Result:** **2 new independently diagnostic signals**, **0 existing bodies substantively rewritten**, and **13 existing signal records cited/extended**. Chapter 35 contains a further-reading bibliography and no novel implementation smell; it was examined rather than inferred irrelevant from its title. Chapter 33 contains software-engineering professionalism and a direct, source-visible caution against suppressing compiler warnings (attributed to `TY-011`), but otherwise no new signal. **12 rejected/consolidated interpretations** are documented below.

### New signals and semantic boundaries

| ID | Direct source | Mechanism and overlap decision |
| --- | --- | --- |
| **CCOMP-020 — Visual Indentation Contradicts the Executed Control-Flow Scope** | Ch. 31 §§31.1,31.4, pp. 732–733, 748–749 | Indentation/grouping makes operations look part of a `for`, `if` or related construct although parser-enforced control scope excludes them. Demonstrate a meaningful discrepancy between visual and executable control. Distinct from `CC-047` (unintended empty statement), `AR-006` (cross-module convention inconsistency), and ordinary formatting preference. |
| **CCOMP-021 — Side-Effectful Arguments Depend on an Unspecified Evaluation Order** | Ch. 31 §31.5, pp. 759–760 | Example: `PrintMessage(++n, n + 2)` in C++, whose result depends on operand sequencing. A reviewer must establish actual language-version semantics and a dependent read/write conflict; neither side effects nor increment operators alone qualify. Distinct from `RG-RT-002` (opaque expressions generally) and `CCOMP-010` (eager evaluation defeating a guard). |

An initially considered new record for **stale comments contradicting executable behavior** was **rejected as a duplicate** after confirming that canonical **`APSD-011`** already describes *Behavioral Documentation Contradicts the Current Implementation*. The duplicate draft `CCOMP-022` was deleted from the working PR branch, leaving the required source attribution in the existing `APSD-011`. This deduplication is deliberate and no new `CCOMP-022` ID is retained.

### Chapter-by-chapter source/canonical-signal mapping

| Chapter / section | Canonical result | Reasoning |
| --- | --- | --- |
| **31 §§31.1–31.4 (pp. 729–749)** | **New `CCOMP-020`**; existing `AR-006` cited | McConnell's “Fundamental Theorem of Formatting” distinguishes indentation that actually exposes program structure from a visually pleasing but false representation. A particular house brace placement, indentation width or line length is not mandatory. Existing `AR-006` captures contradictory conventions across modules rather than this precise execution-scope mismatch. |
| **31 §31.5 (pp. 749–760)** | **New `CCOMP-021`**; `RG-RT-002` cited | The book contrasts complex expressions whose logic is visually obscured and a C++ example with read/write side effects across arguments of unspecified order. Only the sequencing-induced actual correctness risk justifies the new specific ID; generic expression opacity is already covered. |
| **31 §§31.6–31.8 (pp. 763–775)** | `AR-006` and existing layout/convention concepts; **no further IDs** | Comment placement, blank lines, class/member ordering and file organization require context, canonical formatter behavior and a real maintainability issue; isolated preference cannot generate a new signal. |
| **32 §§32.2–32.3 (pp. 778–784)** | `CC-019`, `CC-022`, `RG-RT-002` already cover self-documenting abstractions, names and expressions; `DO-001` cited | Code clarity and human readability are actionable when a specific abstraction or semantic understanding problem exists. Do not require comments simply to meet a ratio or remove all comments. |
| **32 §32.4 (pp. 785–791)** | `APSD-011` cited; `DO-004` cited | The author warns that tedious comments become stale/misleading and recommends searchable markers for unfinished work. Both mechanisms already have independent canonical records. A draft duplicate for stale documentation was removed. |
| **32 §32.5 (pp. 792–812)** | `DO-001`, `DO-002`, `APSD-009`, `CC-010`, `RG-CS-013`, `CC-022` cited/extended | Differentiate redundant narration from useful rationale/constraints, keep consequential usage knowledge near code, document meaningful public interface semantics, do not maintain manual change logs in comments, and prefer expressive code over commentary hiding confusing design. |
| **32 §32.6 (pp. 813–815)** | **0 new signals** | IEEE standards are catalogued as reference options; compliance is context-sensitive and no concrete source-visible misuse is presented. |
| **33 §33.4 (pp. 826–827)** | `TY-011` cited | Intellectual honesty includes understanding a compiler warning before suppressing it. That is already a concrete repository-inspectable signal; generic honesty, humility, curiosity, professional reading and schedule estimates are not source-code defects. |
| **34 §§34.1,34.6,34.7 (pp. 837–849)** | `AR-005`, `CC-019`, `CC-022`, `RG-RT-002` cited/extended | Conquer complexity by meaningful decomposition, choose appropriate abstraction/domain vocabulary and investigate genuine “tricky code.” Specific root causes already have canonical signals; a heuristic such as seven class members, ten decision points or three nested levels does not establish a defect. |
| **34 §34.5, §34.9 (pp. 844–845, 851–852)** | `AR-006` cited; **0 new** | Consistent conventions can make code easier to review, but McConnell explicitly rejects dogmatic uniform methods, global-data bans and universal styles. |
| **35 §§35.1–35.5 (pp. 855–862)** | **0 new signals and 0 citations** | Annotated book/journal lists and the author's Construx professional reading plan are educational resources, not recurring source-level code smells. The chapter is examined and deliberately excluded from signal creation. |

### Exact existing-file attribution inventory

The following 13 records were linked to this book's five-chapter batch without duplicating an existing publication entry:

- `AR-005` — insufficient functional decomposition and complexity (Ch. 34).
- `AR-006` — layout/conventions reflecting actual program structure (Chs. 31, 34).
- `CC-010` — redundant historical/author metadata in source comments (Ch. 32).
- `CC-019` — abstraction-level mismatch in domain work (Ch. 34).
- `CC-022` — names disguising domain roles and contracts (Chs. 32, 34).
- `DO-001` — redundant, low-information documentation (Ch. 32).
- `DO-002` — interface usage constraints documented too far from usage (Ch. 32).
- `DO-004` — unfinished work hidden in non-discoverable comment markers (Ch. 32).
- `APSD-009` — consequential public API behavior missing from exposed contract (Ch. 32).
- `APSD-011` — documentation that conflicts with implemented behavior (Ch. 32).
- `RG-CS-013` — comments covering for opaque code rather than explanation of “why” (Ch. 32).
- `RG-RT-002` — expressions that hide intermediate intent (Chs. 31, 34).
- `TY-011` — compiler/other tooling warnings suppressed without supported rationale (Ch. 33).

**Microsoft Press publisher is not evidence of an observed Microsoft product failure.** The book uses Microsoft Visual Basic language examples, describes historical Microsoft-related tools, and includes references to other authors; no real-world Microsoft incident/reporter was assigned or invented in this batch.

### Rejected or already-covered interpretations (12)

1. Every codebase must use exactly one author-selected brace style or indentation width (Ch. 31): actual scope and repository convention matter, not taste.
2. Every line over an arbitrary character limit is a code smell (Ch. 31): line breaks must convey meaning; fixed columns are context dependent.
3. Every multiple statement on one line constitutes a correctness defect (Ch. 31): actual ambiguity or side-effect ordering matters.
4. Every C++ `++` in arguments is necessarily undefined in every language version (Ch. 31): distinguish actual sequencing and language-standard rules.
5. All comments should be removed to force self-documentation (Ch. 32): rationale, workarounds, constraints, external specifications and interface semantics may be vital.
6. A universal comments-to-code ratio establishes quality (Ch. 32): context-sensitive signal DO-001 already handles redundant prose.
7. Stale comments need a duplicate new signal (Ch. 32): existing APSD-011 fully covers the causal mechanism.
8. Every workaround must be removed instead of explained (Ch. 32): library/environment constraints can justify an explicit documented compatibility exception.
9. Require exact 2004-era IEEE documentation standards or handwritten per-file author/revision histories in all projects (Ch. 32): modern project needs and VCS/document tooling differ; CC-010 covers duplication.
10. Humility, diligence, curiosity or personal working hours should be scored as AI-generated code quality signals (Ch. 33): no repository-inspectable implementation defect.
11. Class member counts, nesting levels and error statistics are universal red flags requiring rewrite (Ch. 34): warning heuristics, not proof; diagnose the actual underlying code structure.
12. Require the author's professional reading list or a single favorite software methodology (Chs. 34–35): the book rejects dogmatic methods and Ch. 35 is a bibliography, not a source of novel defects.

### Validation and next handoff

- **All 35 numbered chapters analyzed**. The five chapters above have explicit dispositions and source locators, including those that yielded no new signals.
- **2 new IDs (`CCOMP-020`, `CCOMP-021`)** created/retained; no `CCOMP-022` should remain after deduplication.
- New documents provide Problem, Consequences, Detection, Remediation, Exceptions, correct basic publication metadata, `source: ai`, `basis: literature-derived` and `reporter: null`.
- Changes limited to Markdown records, this analysis document and PR description. The source book's publisher was not converted into a Microsoft-observed finding.
- **Next step (separate from the five-chapter batch): full final cross-chapter citation/metadata/overlap/CI review**, then PR can be considered for completion. Keep the PR **Draft**; do not merge without user approval.


## Validation and limitations

- Source chapters and specific sections verified against the supplied PDF. Existing canonical signal descriptions and metadata checked before amendments.
- Citation must match the *2004 second edition* and its printed chapter/section/pages; Microsoft Press is the publisher, **not** a real-world finding reporter.
- Executable local repository validation/CI is not claimed green from this connector-only review. Recheck every affected file in the final PR review.

## Independent PR #69 signal review — 2026-12-02

### Scope and method

- PR diff contains **115 changed Markdown files**: **21 newly authored `CCOMP-001`–`CCOMP-021` signals**, **93 existing signal documents** with amended book attribution and occasional targeted content enhancements, and **this book-analysis record**. The 21 new signals predate this independent review.
- Retrieved all **114 changed signal files** at the reviewed branch commit. Checked stable IDs/frontmatter, exactly one Code Complete (second edition) `supportingPublications` entry per changed signal, publication title lengths (maximum 300 characters), and the required five diagnostic sections in each newly created signal. No omissions or structural/bibliographic anomalies surfaced in those checks. These are connector-based structural checks, **not an executable Markdown/YAML schema-validation run**.
- Read and evaluated the **21 new signals**, including their contextual detection criteria, remediation, false-positive safeguards and boundaries with named existing signals. Cross-checked the relevant book passages for the 21 new signals against the user-provided 952-page second-edition PDF, using *printed* page numbering; the prior chapter-by-chapter review records the source mappings for the existing signals. This independent pass did **not** verify all 93 existing entries' individual publication page ranges word-for-word.
- Compared diagnostic boundaries where overlap was likely: preprocessor argument substitution versus language sequencing; switch fallthrough versus misleading visual scope; missing build input dependencies versus build orchestration; cross-pass ordering versus poor data locality; and generic testing/code-quality signals versus more specific mechanisms. No further new ID or catalog-wide merge was justified.

### Corrections made in this independent review

1. **`CCOMP-001`:** Corrected the multi-statement C/C++ macro remediation: a bare brace block does not behave as one statement when used before `else` with a caller-supplied semicolon; explained the usual `do { ... } while (0)` wrapper and its `break`/`continue` caveat. The original book example recommends braces; this refinement is *editorial technical guidance*, not a quotation from McConnell.
2. **`CCOMP-007`:** Clarified that traditional Java colon-labeled switch statement groups can fall through, while Java arrow-labeled switch rules cannot fall through to the next rule.
3. **`CCOMP-021`:** Distinguished C and pre-C++17 unsequenced conflicting accesses (potential undefined behavior) from C++17+ ordinary call arguments that are indeterminately sequenced (unspecified relative order but not automatically undefined behavior). Added applicable diagnostic leads and remediation that preserves the intended previous/new value semantics.

The 93 existing signals were **not bulk-rewritten** merely to increase length. Their existing attribution and unchanged stable IDs were preserved. Microsoft Press remains a publisher citation, **not an observed Microsoft code-defect finding**. No reporter profile or observed-finding metric was created.

### Validation and open gate

- Connector-based file/structure and publication-count checks were completed on **114/114 changed signal files**. All 21 new signals have the expected five named sections. The three revised files were fetched again after their commits and their changed passages confirmed.
- Executable repository scripts (`npm` lint, formatter, type checks, tests and full build) **were not run**: a local Git checkout/package runtime was not available through this review environment. The initial reviewed head had no reported GitHub workflow runs or commit status contexts; **no CI success is claimed**.
- Remaining before merge: run the repository's actual catalog/schema/format and CI checks in a checked-out environment, and independently spot-check the 93 existing signals' detailed page mappings if exhaustive source-level sign-off is required. No unverified check should be marked green.
- The review stays in the **same Draft PR #69**, without merging or transitioning to Ready for Review.
