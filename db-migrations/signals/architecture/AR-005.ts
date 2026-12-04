import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'insufficient-functional-decomposition',
    name: 'Insufficient Functional Decomposition',
    summary:
        'Functions, utilities or modules combine independently meaningful responsibilities without suitable interfaces or boundaries.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A function, component or module combines separable responsibilities that have distinct inputs, invariants, dependencies or reasons to change, yet callers and maintainers must treat them as one unit. The defect is harmful coupling between independent decisions, not code length or the presence of multiple statements.`,
    consequences: `- Changes to one responsibility require inspecting and retesting unrelated behavior, increasing regression risk and review scope.
- Dependencies needed by one concern are dragged into otherwise independent callers and tests, increasing setup and coupling.
- Failure diagnosis becomes less local: an agent must navigate a larger mixed execution path to locate which responsibility violated its contract.`,
    detection: `Trace representative features and fixes through the relevant module, its callers and focused tests. Identify operations performing different kinds of work—e.g. domain decisions, persistence, formatting, transport, policy and orchestration—and map their distinct dependencies and ownership. Confirm that a specific change to one concern forces review or modification of unrelated behavior, prevents a useful test seam, or makes invariant enforcement fragile. Use representative diffs, dependency graphs and change-history evidence where available, excluding formatting, generated code and normal cohesive feature growth. Compare likely split points against transaction, ordering, consistency and performance boundaries: a single transaction coordinator can legitimately orchestrate several steps. Do not report based solely on LOC, indentation, number of branches or a single large class. Distinguish AR-006 (inconsistent conventions), AR-009 (unjustified abstractions), AR-026 (pass-through layers) and YCS-001 (churn plus difficult structure).

**Additional source-grounded review cases (investigate, do not report without corroboration):**

**Domain-validation responsibility (Secure by Design, Chapter 5):** Inspect complex entity operations that interleave unrelated field-format checks, repeated primitive validation, state-transition policy and collection mutation. Confirm that the combination obscures a consequential rule or has already led to inconsistent checks (such as missing quantity bounds); this is evidence of a separable responsibility, not a rule to split every domain entity. Validate domain values at an appropriate canonical boundary while keeping aggregate-level invariants under entity ownership.

**Method-level change clusters (Tornhill, Chapter 15):** When file-level history repeatedly shows an oversized owner changing for different reasons, inspect *which methods or fields* tend to change together within substantive feature work (printed pp. 178–179). Distinct stable clusters can corroborate independently evolving responsibilities and suggest an extraction boundary. This requires line/method-aware diff analysis with rename and code-movement handling and still needs present-day code inspection: a method-level temporal correlation alone is not proof of an SRP violation or grounds to split a cohesive operation. The book attributes the underlying technique to Michael Feathers; treat this as diagnostic support for AR-005, not a separate signal or an instruction to build a new analyzer.

**Change-history corroboration (Tornhill, Chapters 4–5):** For a suspected catch-all module, group representative commits by their underlying reason to change. Repeated edits for independently evolving concerns can reveal misplaced responsibility boundaries even when current dependencies look acceptable. The book's \`app.clj\` example separates three kinds of changes into distinct cohesive modules (Chapter 4, pp. 43–44). Treat names such as \`Manager\`, \`Util\`, \`Helper\` or a conjunction like \`And\` as *weak clues* that can prioritize this check, not as evidence of low cohesion: inspect actual responsibilities and callers before concluding that a split is warranted (Chapter 5, pp. 49–51). A high revision count alone may reflect an actively developed but well-designed module; YCS-001 separately covers independently verified maintenance friction from persistent churn and structural complexity.

Before proposing extraction, trace the intended ownership, callers, invariants, and change history. Determine whether a smaller cohesive owner would reduce actual change or test burden without splitting inseparable state, introducing speculative interfaces, or duplicating a policy. Distinguish the production decomposition problem here from **FE-001** (UI-specific decomposition) and **TE-006** (testability symptoms); report one root cause unless separately evidenced.

**Component-scale change checks (Clean Architecture, Chapters 13 and 16):** inspect representative changes to see whether modules that *always* change for one reason are split across unrelated release components, and whether use cases with different change owners are entangled merely because they traverse the same UI, application, domain and persistence layers. Compare recent commits and invariants rather than requiring one component per feature or enforcing horizontal-only layering.

**Responsibility clusters:** Compare methods' actual field/collaborator usage, reasons to change and subsets used by different clients. In Figure 20.6 (printed p. 255), a Reservation feature sketch reveals groups that could be extracted. A connected group is only a *candidate*: verify the proposed new component has a coherent responsibility and lowers change/test coupling. Method count, class size and imperfect cohesion alone are not evidence.

Feathers's effect sketches and *pinch points* (Chapter 12) can reveal cohesive responsibility clusters, even inside a large class. In Chapter 15, API-heavy mailing-list logic separates orchestration, message forwarding, receiving and sending instead of leaving domain transformations embedded inside transport calls. Confirm independently meaningful responsibilities and their different change/test drivers; a thin adapter is useful only when it isolates a real boundary, not as a mechanical wrapper for every library call.

**Monster method diagnosis:** Chapter 22 separates long, sequential *bulleted* methods (Figure 22.1, printed p. 291) from *snarled* methods with interacting nested branches. Trace whether coherent responsibilities are buried in long procedural sequences or control flow so intertwined that an independent domain rule cannot be understood or changed without unrelated state. Verify real maintenance/test consequences; method length, indentation and the mere existence of a \`switch\` are not sufficient.

**Cohesive extraction test (Ousterhout, Chapter 9):** a useful extracted subtask can be understood without reading its parent, and its parent can rely on the child's contract without inspecting the child's implementation. If two fragments share intricate state, sequencing and invariants, separating them can increase cognitive load even if each function becomes shorter. Conversely, independently changing responsibilities merit a boundary even when the original method is small. Assess real cohesion, not a fixed line-count threshold.

**Decision logic mixed with effects (Khorikov, Chs. 6–7):** Follow an important domain rule from the data it needs to the decisions it makes and the I/O it invokes. If deciding a business outcome forces unrelated filesystem, database or messaging setup in focused tests, investigate whether the pure decision could accept explicit inputs and return an actionable result while a thin outer layer applies effects. Test the decision separately and retain real boundary integration tests. Do not mechanically require an immutable functional core: gathering every input up front can increase I/O, memory pressure, coordination, and code volume. Splitting logic is justified by demonstrably reduced coupling or improved assurance, not merely the presence of side effects.

**Database routines are also code:** Investigate stored procedures or triggers combining unrelated calculations, persistence mechanics and conditions that need different reasons to change. Smaller helper routines can improve domain boundaries, but additional stored calls, query plans and transaction context may make gratuitous extraction counterproductive.`,
    remediation: `Keep one meaningful orchestration responsibility at a clear entrypoint; extract independently evolving domain decisions or I/O adapters behind cohesive APIs with explicit data ownership and minimal coupling. Begin with characterization tests and observable invariants, then split one seam at a time, migrate consumers and verify outputs, error paths, performance and transactional behavior. Reuse stable domain concepts instead of tiny single-use wrappers, arbitrary class quotas, speculative interfaces or cross-process splits. If a costly separation harms consistency, retain the cohesive unit and isolate only its hardest-to-test decisions.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

The appendix recommends first sketching coherent target responsibilities, then moving behavior through small, testable, reversible refactorings. Confirm the extraction simplifies subsequent changes and preserves contracts; do not turn IDE display preferences or a wishful target class outline into an unconditional architectural rule.

When historical changes show independent, recurring reasons to modify a module, consider extracting stable, cohesive parts so changes to one responsibility do not repeatedly disturb the others. Preserve existing behavior with appropriate tests and verify that the resulting boundaries actually reduce cross-responsibility modification. Do not split a module merely to lower its size or churn metric; in some cases improved tests or a more explicit contract are preferable to further decomposition (Tornhill, Chapter 4, pp. 43–45).

Extract meaningful functions or cohesive modules with explicit contracts. Where report computation and output rendering vary independently, separate reportable data production from format-specific presentation, preserving an application-owned contract without making a trivial one-format report unnecessarily layered. Where independent actors own distinct business policies, give each policy a focused owner and keep data shared only if its invariants and ownership truly coincide. Split accidentally unified helpers when the policies have different required behavior; do not preserve or introduce a shared abstraction merely to eliminate similar code. A small facade can present a convenient API without moving independent rules back into one implementation. The case study moves error rendering away from core parsing while acknowledging that convenient canned messages on the exception type can be a reasonable compromise; use change drivers and client needs instead of strictly applying one-class-per-concern rules. Keep the main operation and its recovery/cleanup contract independently understandable where practical, using the language’s appropriate error type or result mechanism rather than mandating exceptions in every stack. Where appropriate, place independent operations in separate files and retain a thin coordinating utility. Make independently meaningful behavior accessible to focused tests without unnecessarily expanding the public package API. If scheduling is a separate responsibility, use a small executor/scheduler boundary so its policy and the underlying request processing can evolve and be tested independently; reuse the platform scheduler rather than hand-rolling thread management.

Feathers's Sprout Method/Class and Wrap Method/Class techniques provide a conservative way to isolate a new, independently meaningful behavior before fully refactoring legacy callers (Chapter 6). Chapter 10 illustrates separating GUI effects from command logic. Treat a sprout/wrap as an incremental migration tactic, not a mandatory long-term abstraction: verify that the existing caller actually invokes the new behavior correctly.`,
    exceptions: `Long algorithms, complicated but cohesive domain operations and intentional transaction or ordering coordinators need not be broken apart. Separating naturally coupled responsibilities can add indirection, network failure modes or validation drift. A documented, low-change module with strong tests and no meaningful independent responsibilities may be best left intact.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

Keeping tightly coupled logic together can improve clarity. Neither a source file exceeding the author's sample 200/500-line ranges nor a long declaration list, standing alone, confirms a decomposable responsibility; first identify actual independent change drivers, use cases or test boundaries. A stable class may have more than one minor change driver without a practical separation benefit; do not mandate one class per operation or create speculative hierarchy layers. Small local helpers, coherent orchestration and operations with no independent contract need not be extracted or placed in separate files.

Different departments may still own one genuinely shared rule with a single authoritative contract; in that case reuse is appropriate. Separate actors alone are not evidence of incompatible policies, and normal parallel development or occasional merge conflicts do not establish an SRP violation.

**Clean Architecture source note (Chapter 7):** Robert C. Martin, *Clean Architecture*, Chapter 7 (supplied PDF pp. 64–69), differentiates module-level responsibility to one actor from the narrower function-level 'one thing' heuristic. His \`Employee\` example contrasts payroll calculation (CFO), hours reporting (COO), and persistence (CTO); sharing \`regularHours()\` creates an accidental cross-policy dependency when the groups need different behavior. The chapter also shows how independent modifications can collide in the same class, and discusses splitting policy owners with an optional coordinating facade. **Iron Bro interpretation:** investigate demonstrated independent change drivers and risk of cross-policy regression; do not flag a class solely for method count, its use of a facade, or the existence of multiple stakeholders.

**Clean Architecture source notes (Chapters 19–20):** Robert C. Martin, *Clean Architecture*, Chapter 19 (supplied PDF pp. 149–152) groups policies by when and why they change, and Chapter 20 (pp. 153–156) distinguishes critical business Entities from application-specific workflow Use Cases. In **AR-005**, these provide additional concrete change-driver evidence for decomposition, not a requirement to instantiate the author's class hierarchy or allocate a separate package to every operation.

**Clean Architecture source note (Chapter 29):** James Grenning, 'Clean Embedded Architecture,' in Robert C. Martin's *Clean Architecture* (supplied PDF pp. 197–199), reorganizes a real embedded source file by domain logic, hardware setup, button/ADC handling and FLASH storage. This reinforces AR-005 **when independently meaningful responsibilities are actually entangled**, not simply because a file has low-level operations.`,
    supportingPublications: [
        'secure-by-design',
        'refactoring-databases',
        'unit-testing-principles-practices-patterns',
        'release-it-1e',
        'your-code-as-a-crime-scene',
        'clean-code-1e',
        'clean-code-2e',
        'clean-architecture',
        'ub-mode-guide-rev-3da62bf',
        'software-architecture-patterns',
        'working-effectively-with-legacy-code',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
        'dependency-injection-principles-practices-patterns',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'refactoring-databases',
    'unit-testing-principles-practices-patterns',
    'release-it-1e',
    'your-code-as-a-crime-scene',
    'clean-code-1e',
    'clean-code-2e',
    'clean-architecture',
    'software-architecture-patterns',
    'working-effectively-with-legacy-code',
    'a-philosophy-of-software-design',
    'antipatterns-1998',
    'dependency-injection-principles-practices-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
