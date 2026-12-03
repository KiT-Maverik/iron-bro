# Effective TypeScript (2nd edition) — Iron Bro signal extraction audit

## Bibliography and boundaries

- **Book:** Dan Vanderkam, _Effective TypeScript: 83 Specific Ways to Improve Your TypeScript_, second edition, O'Reilly Media, May 2024.
- **Public source analyzed:** the [author's companion repository](https://github.com/danvk/effective-typescript), with 83 numbered "Things to Remember" summaries and TypeScript code samples. The companion README says these samples were checked using TypeScript **5.4.5** and strict mode unless noted.
- **Source limitation:** the companion repository is **not the full book**. Findings and citations below derive from its per-item summaries and examples, not from unseen prose, chapter pages or unverified book statements. We do not invent printed page references.
- **Base/catalog:** `KiT-Maverik/iron-bro` branch `master`; a dedicated draft PR and branch `content/effective-typescript-2e` carry all batches.
- **Method:** examine ten numbered items per batch (last batch: 81–83), seek the code-level cause and context gate, search for semantic overlaps, create only distinct actionable signals, and cite each source in its corresponding `supportingPublications`. No ranking by number of new signals.
- **Review caution:** these samples target TS 5.4.5. Check compiler/tool version-sensitive claims separately before making them universal. No full-book fidelity is claimed.

## Batch progress

| Batch | Items | Status                      | New | Existing substantively enriched | Publication-only on existing | Rejected/no separate signal |
| ----- | ----- | --------------------------- | --: | ------------------------------: | ---------------------------: | --------------------------: |
| 1     | 1–10  | Complete (companion source) |   3 |                               3 |                            0 |                           3 |
| 2     | 11–20 | Complete (companion source) |   2 |                               3 |                            1 |                           2 |
| 3     | 21–30 | Complete (companion source) |   2 |                               4 |                            1 |                           1 |
| 4     | 31–40 | Complete (companion source) |   2 |                               6 |                            2 |                           0 |
| 5     | 41–50 | Complete (companion source) |   2 |                               6 |                            2 |                           0 |
| 6     | 51–60 | Complete (companion source) |   2 |                               4 |                            1 |                           0 |
| 7     | 61–70 | Complete (companion source) |   2 |                               7 |                            1 |                           0 |
| 8     | 71–80 | Complete (companion source) |   2 |                               5 |                            4 |                           2 |
| 9     | 81–83 | Complete (companion source) |   0 |                               1 |                            0 |                           2 |

A source item may map to another signal created in the _same_ batch without incrementing the "new signal" count twice.

## Batch 1 (Items 1–10): decisions and evidence

| Item | Disposition                 | Canonical signal / reason                                                                                                                                                                                                                                                         |
| ---: | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|    1 | Not promoted                | Relationship between TypeScript and JavaScript is foundational explanation, not an independently detectable defect. The relevant runtime-type misconception is investigated more precisely under Item 3 / TY-013.                                                                 |
|    2 | Enrich existing             | **TY-011**: compiler options disabling `noImplicitAny`, `strictNullChecks` or broad `strict` checks without a bounded rationale are one manifestation of unjustified safety suppression. Check effective configuration and migration exceptions; do not create a duplicate.       |
|    3 | New                         | **TY-013**: erased/static types cannot validate external runtime JSON or API responses; source includes a typed `fetch` response and illustrates the type/runtime boundary. Distinguish unsafe assertions (TY-001), schema/type duplication (TY-004) and CI emit gates.           |
|    4 | New                         | **TY-014**: TypeScript structural compatibility can admit a plain object to a class-typed contract without the constructor's range check; only actionable when a consumer depends on that construction invariant. Structural mocks and extra properties are not inherently wrong. |
|    5 | Enrich existing             | **TY-002**: the source's `any` examples show loss of checking, refactor protection and reliable contracts; distinguish safe `unknown` and deliberate migration/interop cases.                                                                                                     |
|    6 | Not promoted                | Using editor/language-service exploration and refactoring features is workflow education, not a stable code-level problem unless a separate repository-visible failure mode is shown.                                                                                             |
|    7 | Not promoted                | Sets-of-values and assignability rules are necessary conceptual background; no distinct repo-observable engineering failure follows from not following this explanation alone.                                                                                                    |
|    8 | Map to newly created signal | **TY-013** (second supporting item): erased type/value distinction underlies invalid runtime checks. Example failures are generally caught by TypeScript, so no duplicate "type-space confusion" record. Also relevant to the boundary examples in Item 3.                        |
|    9 | Enrich existing             | **TY-001**: annotation vs assertion; a type assertion on freshly constructed object literals may mask missing required fields/excess-property checks. Keep legitimate interoperability assertions with proved invariants.                                                         |
|   10 | New                         | **TY-015**: boxed object wrapper types in APIs designed for primitives lead to assignability and runtime semantic differences. Distinguish intentional wrappers and normal `Symbol()`/`BigInt()` function calls.                                                                  |

### Batch 1 result

- **3 new records:** `TY-013`, `TY-014`, `TY-015`.
- **3 existing records enriched and directly attributed:** `TY-001`, `TY-002`, `TY-011`.
- **0 publication-only changes to preexisting records:** every preexisting record updated received added diagnostic/remediation/exception detail.
- **3 items without separate actionable signals:** 1, 6, 7.
- **1 item additionally attributed to a record created in this batch:** 8 -> TY-013.
- **Source attribution:** all 3 new signals and all 3 enriched signals cite relevant individual companion files.
- **Open limits:** no printed pagination or full-book prose verification; TypeScript behavior should be evaluated using the analyzed project's compiler version. Cross-PR duplication should be rechecked before final merge.
- **Next:** Items 71–80 after Batch 7. Do not merge this PR before explicit owner approval.

## Batch 2 (Items 11–20): decisions and evidence

| Item | Disposition                                         | Canonical signal / reason                                                                                                                                                     |
| ---: | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   11 | **New TY-016**                                      | Excess-property checks on fresh object literals are not exact-object guarantees for passed variables; flag only material unknown/typo keys in closed configuration contracts. |
|   12 | **Existing AR-015 enriched**                        | Repeated function and callback signatures expressing one evolving contract may diverge. Prefer derived/shared types where ownership genuinely matches.                        |
|   13 | **Not promoted**                                    | `type` versus `interface` and declaration merging are trade-offs, not standalone detectable code smells based on these examples.                                              |
|   14 | **New TY-017**                                      | Unadvertised mutation of caller-owned input; source's destructive array-sum example demonstrates the hazard. Intentional in-place APIs are exceptions.                        |
|   15 | **Existing AR-015 enriched**                        | Repeated type-level knowledge with independent update paths; refrain from merging coincidentally similar contracts that evolve independently.                                 |
|   16 | **Existing TY-002 enriched**                        | Unconstrained index signatures erase known field/value contracts; truly dynamic keys remain valid.                                                                            |
|   17 | **Not promoted**                                    | Numeric index-signature use versus `ArrayLike`/tuples/`Iterable` is insufficient alone to establish a recurring defect beyond concrete modeling errors.                       |
|   18 | **Existing TY-005 enriched**                        | Redundant inferred type annotations may add maintenance churn; public APIs and object-literal checks justify explicit types.                                                  |
|   19 | **Existing RG-RT-003 Supporting Publications only** | Variable reused for unrelated semantic values already covered; no duplicate/new body changes necessary.                                                                       |
|   20 | **Existing TY-002 enriched**                        | Loss of useful narrow literal inference may lead to avoidable casts; legitimate widening from mutation/context is not a finding.                                              |

### Batch 2 outcome

- **2 new signals:** TY-016 and TY-017.
- **3 existing signals substantively enriched:** AR-015 (Items 12, 15), TY-002 (Items 16, 20), TY-005 (Item 18).
- **1 existing signal attributed only:** RG-RT-003 (Item 19).
- **2 declined for no standalone evidence:** Items 13 and 17.
- **Source scope:** exact per-item companion summaries and code samples, not unseen complete book prose. No printed pages invented.
- **Next:** Items 21–30. PR remains draft; do not merge without owner approval.

## Batch 3 (Items 21–30): decisions and evidence

| Item | Disposition                          | Canonical signal / reason                                                                                                                                                                                        |
| ---: | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   21 | Existing TY-001 enriched             | A partially built object created via `{} as CompleteType` can bypass required-field checks; use complete literals/spreads or an explicit draft stage. Do not flag validated builders.                            |
|   22 | Existing TY-001 enriched             | Type narrowing and real discriminant guards are preferable to unsupported assertions. TypeScript control-flow limits alone do not constitute a new defect.                                                       |
|   23 | **New TY-018**                       | Shared mutable aliases and calls can make earlier type refinements stale; require a reachable writer, use and broken invariant.                                                                                  |
|   24 | Existing TY-002 enriched             | Contextual inference can be lost when a narrow tuple or literal is extracted into a variable, leading to gratuitous assertions.                                                                                  |
|   25 | Existing TY-002 enriched (exception) | Evolving inference from empty arrays, null or undefined can be **legitimate**; avoid mechanically treating intermediate editor-displayed `any[]` as a defect.                                                    |
|   26 | Not promoted                         | Functional libraries or utility combinators are sometimes clearer and more type-friendly, but the choice of imperative versus functional form is not an independently supported recurring code defect.           |
|   27 | **New TY-019**                       | Cached/synchronous callback completion versus delayed/asynchronous completion can violate caller ordering assumptions; source demonstrates `success` overwritten by `loading`. Do not universally ban callbacks. |
|   28 | Existing TY-010 enriched             | Partial generic inference may legitimately motivate a class or curried factory; distinguish justified staged type relationships from needlessly elaborate types.                                                 |
|   29 | Existing TY-006 publication-only     | The book's mutually exclusive request state model directly supports the already comprehensive `Invalid States Representable` signal; no new record or redundant rewrite.                                         |
|   30 | Existing TY-007 enriched             | Reusing permissive input/options types for normalized output can falsely make guaranteed fields optional; separate canonical output from loose input contracts.                                                  |

### Batch 3 outcome

- **2 new:** TY-018, TY-019.
- **4 existing substantively enriched:** TY-001, TY-002, TY-010, TY-007.
- **1 existing source-only:** TY-006.
- **1 rejected without separate actionable evidence:** Item 26.
- **Other maintenance:** TY-017 now explicitly distinguishes CC-003's ambiguous output parameters from unexpected consumption of a caller-owned input, to avoid a duplicate finding.
- **Verification scope:** source repository item-level summaries and examples, not the unseen full book.
- **Next:** Items 31–40. Keep this PR draft and do not merge without owner approval.

## Batch 4 (Items 31–40): decisions and evidence

| Item | Disposition                              | Canonical signal / reason                                                                                                                                          |
| ---: | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|   31 | AR-015 enriched; TY-017 publication-only | Duplicated TypeScript information in documentation can drift from type declarations; non-mutation belongs in enforceable parameter contracts when appropriate.     |
|   32 | TY-007 enriched                          | A nullable core alias may force absence handling even where a contract guarantees presence. A nullable boundary or explicitly named nullable alias can be correct. |
|   33 | TY-006 enriched                          | Correlated absent/present fields should avoid representing impossible half-initialized states. The source's falsy-zero check is a separate value-level mistake.    |
|   34 | TY-012 enriched                          | Independent union-valued properties can permit unsupported cross-variant combinations. Use a correlated variant union where domain invariants justify it.          |
|   35 | TY-009 enriched                          | Unrestricted `string` loses finite vocabulary, key or date semantics; do not ban user-provided text or open domains.                                               |
|   36 | RG-RT-021 enriched                       | In-domain sentinels such as `-1` can be used accidentally in a valid numeric operation; guard missing values explicitly.                                           |
|   37 | TY-007 enriched                          | Excessive optional fields create repeated, drifting defaults and hide guaranteed normalized values.                                                                |
|   38 | RG-CS-004 publication-only               | Easily swapped same-typed positional parameters already fall under confusing parameter-list contracts.                                                             |
|   39 | **New TY-020**                           | Redundant parallel internal representations of the same concept cause repeated unnecessary conversion; genuine external/persistence boundaries justify adapters.   |
|   40 | **New TY-021**                           | Types that look precise but misrepresent supported value spaces create false rejections or unsupported acceptance; diagnose against the real grammar.              |

### Batch 4 outcome

- **2 new signals:** TY-020 and TY-021.
- **6 existing records substantively enriched:** AR-015, TY-007, TY-006, TY-012, TY-009, RG-RT-021.
- **2 existing records attributed by supporting publication only:** TY-017 and RG-CS-004.
- **0 items without a mapping:** each item either yields a distinct signal or improves canonical existing coverage. This does not imply all instances of the discussed coding practices are defects.
- **Source limitation:** companion-repository item summaries and code samples, not the complete book text.
- **Next:** Items 41–50; do not merge this draft PR without the owner's approval.

## Batch 5 (Items 41–50): decisions and evidence

| Item | Disposition                                                     | Canonical signal / reason                                                                                                                                                                                                                                          |
| ---: | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|   41 | CC-022 enriched                                                 | Domain vocabulary in type/interface names is valuable when inaccurate or ambiguous generic naming causes a concrete misreading; avoid blanket naming-style prescriptions.                                                                                          |
|   42 | TY-021 enriched                                                 | Handwritten external types extrapolated from a few sample payloads may omit supported variants, nullability or geometry collections; compare with official source schemas and supported versions.                                                                  |
|   43 | TY-002 enriched                                                 | An `any` at a broad object/function or exported return scope propagates loss of checking; narrow unavoidable compatibility casts at the use site.                                                                                                                  |
|   44 | TY-002 enriched                                                 | Where type information is available, precise array, object or callable shapes are preferable to unconstrained `any`; prefer `unknown[]` or other accurate safer types as appropriate. The companion author's summary notes its own examples could use `unknown[]`. |
|   45 | TY-001 enriched                                                 | Encapsulate a justified assertion in a small, truthful, testable helper rather than loosening its whole public API; this does **not** make unchecked external JSON valid.                                                                                          |
|   46 | TY-013 enriched                                                 | Use `unknown` for untrusted parsed data. Return-only generic parsers such as `parseYAML<T>(): T` without a validator create a caller-selected false shape guarantee.                                                                                               |
|   47 | **New TY-022**                                                  | Adding custom platform-object properties through `as any` hides typos, wrong value types and pre-initialization reads. Type-safe declared extensions with accurate optionality are permitted.                                                                      |
|   48 | **New TY-023; CC-049 enriched; TY-017/TY-018 publication-only** | A dynamic index lookup may return `undefined` despite `T` inference. Narrower subclass overrides can violate base contracts; mutation and stale guards already have canonical signals.                                                                             |
|   49 | TY-002 enriched                                                 | Type-coverage changes and untyped third-party imports can reveal `any` propagation despite `noImplicitAny`. Report a real lost guarantee, not a drop in a metric alone.                                                                                            |
|   50 | TY-021 enriched                                                 | Inaccurate generic parameter domains such as a `Pick<T,K>` analog without `K extends keyof T` can produce misleading types for invalid keys; the generic-as-function analogy alone is not a defect.                                                                |

### Batch 5 result

- **2 new records:** `TY-022` and `TY-023`.
- **6 existing records substantively enriched and cited:** `CC-022` (41), `TY-021` (42, 50), `TY-002` (43, 44, 49), `TY-001` (45), `TY-013` (46), `CC-049` (48).
- **2 existing records attributed only:** `TY-017`, `TY-018` (48, separate already-covered consequences of mutation and stale refinements).
- **0 unreviewed/rejected entries in this batch:** all ten source items have documented dispositions, not all code idioms automatically become findings.
- **Known source limitation:** item summaries and examples from the author's GitHub companion, not complete printed book prose; inspect TypeScript compiler version and effective flags before treating version-dependent checking as universal.
- **Next:** Items 51–60. This draft PR requires explicit owner approval to merge.

## Batch 6 (Items 51–60): decisions and evidence

| Item | Disposition                         | Canonical signal / reason                                                                                                                                                                                             |
| ---: | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   51 | TY-010 enriched                     | Extra generic parameters without a meaningful relation can add cognitive cost and unsound return-only type guarantees; avoid mechanical occurrence-count rules because inference and constraints matter.              |
|   52 | TY-021 enriched                     | Multiple overload signatures may reject a valid union argument or erase the input/output correlation; compare actual behavior to conditional-return modeling or distinct named operations.                            |
|   53 | TY-021 enriched                     | Unwanted conditional union distribution can accept invalid cross-member combinations or lose an intended tuple-length alternative; test both distributive and non-distributive cases including `never` and `boolean`. |
|   54 | TY-009 enriched                     | A documented structured string grammar may justify a template-literal key or finite string relationship; arbitrary text and open future protocols do not.                                                             |
|   55 | **New TY-024**                      | Important exported type-level contracts can regress in inference/rejection semantics without runtime test failures. Require specific missing compile-level checks, not a test for every alias.                        |
|   56 | TY-010 enriched                     | Poorly presented public generic type expansions can conceal intended API behavior and impose maintenance cost, but hover formatting alone is not a defect.                                                            |
|   57 | TY-010 enriched                     | Unsupported deep type recursion can cause compiler instantiation-depth errors on realistic inputs; use accumulators/tail recursion only when justified by verified compiler behavior.                                 |
|   58 | TY-010 enriched                     | Deep type-level interpreters may be costlier than deterministic codegen from an authoritative schema, with a CI generation/diff gate; generation has trade-offs and is not always better.                             |
|   59 | **New TY-025**                      | A closed discriminated union can gain a new case without a required dispatcher handling it. Exhaustive `never`, typed handler maps or equivalent checks enforce the update-time invariant.                            |
|   60 | TY-023 enriched; TY-001 source-only | Structurally typed object parameters can carry extra enumerable keys; casting every `for...in` key to `keyof T` does not establish safe indexed reads or accurate value types.                                        |

### Batch 6 outcome

- **2 new records:** `TY-024` and `TY-025`.
- **4 existing records substantively enriched:** `TY-010` (51, 56–58), `TY-021` (52–53), `TY-009` (54), `TY-023` (60).
- **1 existing publication-only record:** `TY-001` (60, the unchecked assertion is a symptom of the indexed-read issue).
- **0 items unassigned:** all ten have source-grounded dispositions and explicit false-positive gates.
- **Source limitation:** the author's companion item summaries and examples, not the complete printed book; compiler-specific behavior reflects the companion's TypeScript 5.4.5 examples and should be rechecked against target versions.
- **Next:** Items 61–70. PR remains Draft and must not be merged without explicit owner approval.

## Batch 7 (Items 61–70): decisions and evidence

| Item | Disposition                                  | Canonical signal / reason                                                                                                                                                                                                 |
| ---: | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   61 | **AR-015 enriched**                          | A separate policy table can omit newly added typed properties, silently causing stale refresh, cache or serialization rules. An authoritative `Record<keyof T, ...>` keeps required decisions synchronized.               |
|   62 | **TY-021 enriched**                          | Route/parameter contracts may allow extra arguments or reject legitimate zero-argument calls when the rest tuple depends on the route; match actual supported input relationships.                                        |
|   63 | **TY-006 enriched; TY-012 publication-only** | Structural `A                                                                                                                                                                                                             | B`can admit a value satisfying both variants when the domain requires XOR. Optional`never` or a discriminator may model genuinely exclusive alternatives; all combinations could instead be valid. |
|   64 | **TY-009 enriched**                          | Same-shaped identifiers, paths or measurement values can be confused when the domain requires nominal separation; a validated brand can help without creating runtime enforcement by itself.                              |
|   65 | **DE-008 enriched**                          | TypeScript compiler/build-only declarations belong in correct dependency groups; keep publicly required declaration dependencies available to consumers.                                                                  |
|   66 | **TY-021 enriched**                          | Actual library, `@types`, and compiler version mismatch can make published declarations inaccurate for the installed runtime. Version difference alone is not a finding.                                                  |
|   67 | **New TY-026**                               | Named public parameter and return types that are not exported may force consumers into deep imports or reconstruction despite being part of a supported API.                                                              |
|   68 | **DO-002 enriched**                          | TSDoc/JSDoc makes material public API semantics, parameters and deprecation discoverable at use sites; avoid duplicating type signatures in prose.                                                                        |
|   69 | **New TY-027**                               | Callback declarations and invocation can disagree on required dynamic `this` context, including detached methods and DOM callbacks.                                                                                       |
|   70 | **DE-011 enriched**                          | Published declaration files can force browser consumers to install unnecessary Node-only types; structural mirroring may reduce nonessential transitive type requirements if it accurately expresses the used capability. |

### Batch 7 outcome

- **2 new signals:** `TY-026`, `TY-027`.
- **7 existing signals enriched:** `AR-015`, `TY-021`, `TY-006`, `TY-009`, `DE-008`, `DO-002`, `DE-011`.
- **1 publication-only existing signal:** `TY-012` (Item 63; the canonical XOR invalid-state finding is `TY-006`).
- **0 items rejected/no separate source mapping.** All ten companion entries have an explicit disposition, without treating every suggestion as a finding.
- **Source limitations:** conclusions use the author's published companion samples and Things to Remember, not the unseen complete book. Compiler and package behaviors should be verified against the consumer's supported versions.
- **Next:** Items 71–80, continuing in the same Draft PR without merging.

## Batch 8–9 (Items 71–83): final decisions and evidence

The last **13 items were reviewed together** at the owner's request, while preserving the original ten-item batch 8 and three-item batch 9 progress rows. Outcomes may overlap where one source contributes to the primary signal and another canonical signal receives only a supporting publication.

| Item | Disposition                                  | Canonical signal / reason                                                                                                                                                                                                                |
| ---: | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   71 | **TY-021 enriched**                          | Type-level method/global augmentation may deliberately narrow existing APIs but can also claim behavior the runtime never supplies. Verify supported overload/call semantics before reporting; declaration merging itself is legitimate. |
|   72 | **New TY-028**                               | A TypeScript-only runtime-emitted construct can break a supported type-stripping loader or incompatible transpilation path. A correctly supported `enum`, parameter property or decorator is not automatically a code smell.             |
|   73 | **New TL-012**                               | Missing or stale source-map links through generated JS and bundlers can make runtime diagnostics impossible to map to authored source; preserve private debugging without unintended source disclosure.                                  |
|   74 | **TY-013 enriched; TY-004 publication-only** | Runtime request validation cannot be performed by erased TypeScript interfaces. A canonical schema/generated validator avoids schema/type drift; separate the missing boundary guard from duplicated sources of truth.                   |
|   75 | **TY-001 enriched**                          | Unchecked casts between `EventTarget`, `HTMLElement`, specific DOM elements and events can mask null/mismatched runtime values. Narrow from actual event/DOM evidence; no blanket ban on assertions.                                     |
|   76 | **TY-021 enriched; TY-022 publication-only** | Effective `tsconfig`/ambient globals/asset declarations must match the _actual target environment_; declaring browser or Node globals does not create runtime capabilities.                                                              |
|   77 | **CC-023 enriched; TY-024 publication-only** | Static checking proves type relationships but cannot prove the function computes the right behavior; tests should target material semantic requirements, with type-level tests covering the distinct public inference contract.          |
|   78 | **TY-010 enriched; CI-001 publication-only** | Diagnose `tsc` versus `tsserver` costs and prove expensive generic types are responsible before simplifying. Independent CI/build-graph slowness belongs in feedback-loop signals.                                                       |
|   79 | **Not promoted**                             | Prefer modern syntax where justified, but legacy constructor/prototype style alone is not a context-sensitive recurring defect. Preserve compatibility requirements.                                                                     |
|   80 | **Not promoted**                             | `@ts-check` and JSDoc are transitional checking techniques; absence of this particular migration step is not a code-level defect.                                                                                                        |
|   81 | **Not promoted**                             | `allowJs` for mixed-language migration is optional implementation strategy; no standalone signal without an actual unsupported source/build path.                                                                                        |
|   82 | **Not promoted**                             | Dependency-graph migration order and avoiding opportunistic refactoring are useful process guidance, not a distinct recurring code-quality mechanism beyond existing scope/dependency signals.                                           |
|   83 | **TY-002 enriched**                          | A completed TS migration with `noImplicitAny` disabled can leave actionable untyped flows; a staged migration and deliberate explicit `any` are not by themselves a finding.                                                             |

### Final source-review outcome

- **2 new signals in the final 13:** `TY-028` and `TL-012`.
- **6 existing signals substantively enriched:** `TY-021`, `TY-013`, `TY-001`, `CC-023`, `TY-010`, `TY-002`.
- **4 existing signals received supporting references only:** `TY-004`, `TY-022`, `TY-024`, `CI-001`.
- **4 items intentionally not promoted:** 79–82.
- **All 83 companion items reviewed**, with a recorded individual outcome; none pending.
- **Review limit:** this is an analysis of published companion summaries and code examples, **not** proof that the full book prose was read or that every underlying claim applies to modern compilers without version-specific verification.
- **Operational limit:** remote connector allows source/metadata verification and Git commits; repository tests, type checking, and content-validation CI have not been run in this session. This PR remains Draft until owner approval.

## Complete companion-repository table of contents and review status

### Chapter 1: Getting to Know TypeScript

- [1. Understand the Relationship Between TypeScript and JavaScript](https://github.com/danvk/effective-typescript/blob/main/samples/ch-intro/ts-vs-js.md) — analyzed
- [2. Know Which TypeScript Options You're Using](https://github.com/danvk/effective-typescript/blob/main/samples/ch-intro/which-ts.md) — analyzed
- [3. Understand That Code Generation Is Independent of Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-intro/independent.md) — analyzed
- [4. Get Comfortable with Structural Typing](https://github.com/danvk/effective-typescript/blob/main/samples/ch-intro/structural.md) — analyzed
- [5. Limit Use of the `any` Type](https://github.com/danvk/effective-typescript/blob/main/samples/ch-intro/any.md) — analyzed

### Chapter 2: TypeScript's Type System

- [6. Use Your Editor to Interrogate and Explore the Type System](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/editor.md) — analyzed
- [7. Think of Types as Sets of Values](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/types-as-sets.md) — analyzed
- [8. Know How to Tell Whether a Symbol Is in the Type Space or Value Space](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/type-value-space.md) — analyzed
- [9. Prefer Type Annotations to Type Assertions](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/prefer-declarations-to-assertions.md) — analyzed
- [10. Avoid Object Wrapper Types (String, Number, Boolean, Symbol, BigInt)](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/avoid-object-wrapper-types.md) — analyzed
- [11. Distinguish Excess Property Checking from Type Checking](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/excess-property-checking.md) — analyzed
- [12. Apply Types to Entire Function Expressions When Possible](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/type-entire-functions.md) — analyzed
- [13. Know the Differences Between `type` and `interface`](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/type-vs-interface.md) — analyzed
- [14. Use `readonly` to Avoid Errors Associated with Mutation](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/readonly.md) — analyzed
- [15. Use Type Operations and Generic Types to Avoid Repeating Yourself](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/map-between-types.md) — analyzed
- [16. Prefer More Precise Alternatives to Index Signatures](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/index-for-dynamic.md) — analyzed
- [17. Avoid Numeric Index Signatures](https://github.com/danvk/effective-typescript/blob/main/samples/ch-types/number-index.md) — analyzed

### Chapter 3: Type Inference and Control Flow Analysis

- [18. Avoid Cluttering Your Code with Inferable Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/avoid-inferable.md) — analyzed
- [19. Use Different Variables for Different Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/one-var-one-type.md) — analyzed
- [20. Understand How a Variable Gets Its Type](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/widening.md) — analyzed
- [21. Create Objects All at Once](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/all-at-once.md) — analyzed
- [22. Understand Type Narrowing](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/narrowing.md) — analyzed
- [23. Be Consistent in Your Use of Aliases](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/avoid-aliasing.md) — analyzed
- [24. Understand How Context Is Used in Type Inference](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/context-inference.md) — analyzed
- [25. Understand Evolving Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/evolving-any.md) — analyzed
- [26. Use Functional Constructs and Libraries to Help Types Flow](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/functional-libraries.md) — analyzed
- [27. Use async Functions Instead of Callbacks to Improve Type Flow](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/use-async-await.md) — analyzed
- [28. Use Classes and Currying to Create New Inference Sites](https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/inference-sites.md) — analyzed

### Chapter 4: Type Design

- [29. Prefer Types That Always Represent Valid States](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/valid-states.md) — analyzed
- [30. Be Liberal in What You Accept and Strict in What You Produce](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/loose-accept-strict-produce.md) — analyzed
- [31. Don’t Repeat Type Information in Documentation](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/jsdoc-repeat.md) — analyzed
- [32. Avoid Including `null` or `undefined` in Type Aliases](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/null-in-type.md) — analyzed
- [33. Push Null Values to the Perimeter of Your Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/null-values-to-perimeter.md) — analyzed
- [34. Prefer Unions of Interfaces to Interfaces with Unions](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/union-of-interfaces.md) — analyzed
- [35. Prefer More Precise Alternatives to String Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/avoid-strings.md) — analyzed
- [36. Use a Distinct Type for Special Values](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/in-domain-null.md) — analyzed
- [37. Limit the Use of Optional Properties](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/avoid-optional.md) — analyzed
- [38. Avoid Repeated Parameters of the Same Type](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/same-type-params.md) — analyzed
- [39. Prefer Unifying Types to Modeling Differences](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/unify.md) — analyzed
- [40. Prefer Imprecise Types to Inaccurate Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/incomplete-over-inaccurate.md) — analyzed
- [41. Name Types Using the Language of Your Problem Domain](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/language-of-domain.md) — analyzed
- [42. Avoid Types Based on Anecdotal Data](https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/consider-codegen.md) — analyzed

### Chapter 5: Unsoundness and the any Type

- [43. Use the Narrowest Possible Scope for `any` Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/narrowest-any.md) — analyzed
- [44. Prefer More Precise Variants of `any` to Plain `any`](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/specific-any.md) — analyzed
- [45. Hide Unsafe Type Assertions in Well-Typed Functions](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/hide-unsafe-casts.md) — analyzed
- [46. Use unknown Instead of `any` for Values with an Unknown Type](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/never-unknown.md) — analyzed
- [47. Prefer Type-Safe Approaches to Monkey Patching](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/type-safe-monkey.md) — analyzed
- [48. Avoid Soundness Traps](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/unsoundness.md) — analyzed
- [49. Track Your Type Coverage to Prevent Regressions in Type Safety](https://github.com/danvk/effective-typescript/blob/main/samples/ch-any/type-percentage.md) — analyzed

### Chapter 6: Generics and Type-Level Programming

- [50. Think of Generics as Functions Between Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/functions-on-types.md) — analyzed
- [51. Avoid Unnecessary Type Parameters](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/golden-rule.md) — analyzed
- [52. Prefer Conditional Types to Overload Signatures](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/conditional-overload.md) — analyzed
- [53. Know How to Control the Distribution of Unions over Conditional Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/control-distribution.md) — analyzed
- [54. Use Template Literal Types to Model DSLs and Relationships Between Strings](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/template-dsl.md) — analyzed
- [55. Write Tests for Your Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/test-your-types.md) — analyzed
- [56. Pay Attention to How Types Display](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/type-display.md) — analyzed
- [57. Prefer Tail-Recursive Generic Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/tail-recursion.md) — analyzed
- [58. Consider Codegen as an Alternative to Complex Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-generics/codegen-alt.md) — analyzed

### Chapter 7: TypeScript Recipes

- [59. Use `never` Types to Perform Exhaustiveness Checking](https://github.com/danvk/effective-typescript/blob/main/samples/ch-recipes/exhaustiveness.md) — analyzed
- [60. Know How to Iterate Over Objects](https://github.com/danvk/effective-typescript/blob/main/samples/ch-recipes/iterate-objects.md) — analyzed
- [61. Use `Record` Types to Keep Values in Sync](https://github.com/danvk/effective-typescript/blob/main/samples/ch-recipes/values-in-sync.md) — analyzed
- [62. Use Rest Parameters and Tuple Types to Model Variadic Functions](https://github.com/danvk/effective-typescript/blob/main/samples/ch-recipes/conditional-varargs.md) — analyzed
- [63. Use Optional `never` Properties to Model Exclusive Or](https://github.com/danvk/effective-typescript/blob/main/samples/ch-recipes/optional-never.md) — analyzed
- [64. Consider Brands for Nominal Typing](https://github.com/danvk/effective-typescript/blob/main/samples/ch-recipes/brands.md) — analyzed

### Chapter 8: Type Declarations and @types

- [65. Put TypeScript and `@types` in `devDependencies`](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/dev-dependencies.md) — analyzed
- [66. Understand the Three Versions Involved in Type Declarations](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/three-versions.md) — analyzed
- [67. Export All Types That Appear in Public APIs](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/export-your-types.md) — analyzed
- [68. Use TSDoc for API Comments](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/use-tsdoc.md) — analyzed
- [69. Provide a Type for `this` in Callbacks if It's Part of Their API](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/this-in-callbacks.md) — analyzed
- [70. Mirror Types to Sever Dependencies](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/mirror-types-for-deps.md) — analyzed
- [71. Use Module Augmentation to Improve Types](https://github.com/danvk/effective-typescript/blob/main/samples/ch-declarations/augment-improve.md) — analyzed

### Chapter 9: Writing and Running Your Code

- [72. Prefer ECMAScript Features to TypeScript Features](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/avoid-non-ecma.md) — analyzed
- [73. Use Source Maps to Debug TypeScript](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/source-maps-debug.md) — analyzed
- [74. Know How to Reconstruct Types at Runtime](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/runtime-types.md) — analyzed
- [75. Understand the DOM Hierarchy](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/understand-the-dom.md) — analyzed
- [76. Create an Accurate Model of Your Environment](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/model-env.md) — analyzed
- [77. Understand the Relationship Between Type Checking and Unit Testing](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/types-or-tests.md) — analyzed
- [78. Pay Attention to Compiler Performance](https://github.com/danvk/effective-typescript/blob/main/samples/ch-write-run/performance.md) — analyzed

### Chapter 10: Modernization and Migration

- [79. Write Modern JavaScript](https://github.com/danvk/effective-typescript/blob/main/samples/ch-migrate/write-modern-js.md) — analyzed
- [80. Use `@ts-check` and JSDoc to Experiment with TypeScript](https://github.com/danvk/effective-typescript/blob/main/samples/ch-migrate/jsdoc-tscheck.md) — analyzed
- [81. Use `allowJs` to Mix TypeScript and JavaScript](https://github.com/danvk/effective-typescript/blob/main/samples/ch-migrate/allowjs.md) — analyzed
- [82. Convert Module by Module Up Your Dependency Graph](https://github.com/danvk/effective-typescript/blob/main/samples/ch-migrate/convert-up-the-graph.md) — analyzed
- [83. Don't Consider Migration Complete Until You Enable `noImplicitAny`](https://github.com/danvk/effective-typescript/blob/main/samples/ch-migrate/start-loose.md) — analyzed

## Final review checklist (all 83 companion items reviewed; full repository validation pending)

- [x] Every item 1–83 actually inspected (companion summaries and available examples), including items rejected as non-signals.
- [x] Every accepted finding mapped to a canonical signal and exact companion-item publication.
- [ ] No duplicate root-cause records or cross-PR ID collisions.
- [x] Changed-signal metadata, mandatory sections and companion-item publication paths structurally verified across the 38 changed signal files.
- [ ] Repository formatting/validation and source-version-sensitive advice checked.
- [x] Audit reconciled to the committed PR diff: 83 reviewed items, 17 added signals, 0 pending items.
- [ ] Owner explicitly approves any merge.
