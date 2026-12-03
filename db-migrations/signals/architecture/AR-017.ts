import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'uncontrolled-public-api-growth',
    name: 'Uncontrolled Public API Growth',
    summary: 'Internal helpers and implementation details are exported as public package contracts.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Implementation types, helpers or concrete infrastructure entrypoints are unintentionally exposed as **supported or de facto consumable APIs** of a component. Callers can then couple directly to details the component intended to keep replaceable, creating avoidable compatibility obligations and weakening its declared ownership boundaries. Mere language-level \`public\` visibility is not automatically publication: actual module exports, package rules and supported consumer contracts determine the boundary.

Implementation details or helpers become externally reachable through package exports or visibility changes without a deliberate public API decision. Consumers may then rely on interfaces that were intended to remain free to change, including test-only convenience surfaces.`,
    consequences: `- Internal reorganizations or implementation substitutions require downstream consumer migrations because callers depend on accidental entrypoints.
- A component cannot enforce important invariants or ownership rules when consumers can circumvent the approved facade, port or public contract.
- More externally consumable symbols increase the surface whose compatibility must be reviewed, documented and tested, particularly for independently versioned libraries.

- Once consumers depend on accidentally exported helpers, otherwise internal refactors can become breaking compatibility changes.
- The team incurs documentation, testing, deprecation and versioning obligations for interfaces that do not belong to the intended supported contract.`,
    detection: `1. Identify the **actual published component interface**: package exports, library declarations, module descriptors, visibility rules, generated clients, documented APIs and intended consumers.
2. Compare that contract with exported implementation types, constructors, repositories, helpers and lifecycle hooks. Check real imports/usages outside the owning component and distinguish public *inside a module* from externally published APIs.
3. Demonstrate an unwanted obligation or boundary bypass: a consumer instantiates a concrete implementation, uses an internal method, requires an otherwise private type in its public signature, or breaks when a legitimate internal refactor occurs.
4. Check whether the exposed surface is intentional for plugins, testing, frameworks, reflection or long-standing compatibility. An unused export or a \`public\` keyword alone is a lead, not proof of harmful API growth.

**Boundary distinction:** AR-018 is an import into an explicitly **private package path**. CA-008 is a proven **backchannel bypass** of an intended facade/port, even if its implementation happens to be publicly exported. Prefer the most precise root cause rather than issuing duplicate reports.

- Inspect package entrypoints, export maps, generated declarations and friend-assembly/internal exposure changes. Identify newly reachable symbols and whether the supported public contract intentionally includes them.
- Trace current consumers, API/version stability obligations and why visibility was widened (including test-only convenience). Check whether narrower internal interfaces or test seams would satisfy the same need.
- Flag only unintended expansion with real compatibility or encapsulation cost. A deliberate public extension, or a scoped internal friend relationship, is not necessarily an uncontrolled public API.

**Legacy-code extraction (Feathers, Chapter 20):** An extracted facade or controller can tempt an author to expose extra original-class methods. Confirm that the helpers actually become *supported external API* and carry compatibility obligations, rather than being internal test-only visibility. Chapter 10 demonstrates a protected method exposed through a testing subclass; that controlled technique does not itself publish a supported package export.

**Hide Method (Refactoring.Guru) follow-up:** compare the actual exported package surface with consumer contracts before changing visibility. An implementation-only helper that leaks as a supported API can carry compatibility costs; an internal source-language \`export\` that cannot be imported through supported entrypoints is not automatically public. Preserve legitimate SDK extension points and existing consumers when narrowing exports.

**Consumer-facing overexposure check (Ousterhout, Chapters 4-5):** examine whether consumers of a *common* operation are forced to learn incidental internals or rarely used options. Distinguish mere export count from an evidenced burden on supported callers. APSD-001 covers low-value interface depth in a functioning module; APSD-004 covers routine caller-supplied mechanical choices. Use the narrowest supported finding rather than issuing several for one API defect.

**Getter/setter surface check (Ousterhout, Chapter 19.6):** examine public accessors introduced merely because internal fields exist. Identify whether they turn incidental representation into a maintained public contract, allow invariant bypasses or require consumers to manipulate state that should be encapsulated by higher-level operations. Getter/setter syntax alone is not problematic; stable DTOs, read-only observations, framework bindings and legitimate state APIs can be appropriate. Prefer APSD-003 for live mutable representation escaping its owner or APSD-001 for independently demonstrable shallow-interface burden; do not report multiple names for one root cause.

**Test-driven API expansion (Khorikov, Ch. 11):** Before exposing a private price calculation, status field or helper solely for unit tests, inspect whether it becomes a supported consumer API and whether tests would thereby assert replaceable implementation details. Prefer asserting the actual observable business result; if a private algorithm embodies a separate important rule, consider extracting an independently meaningful component rather than publicizing the original helper. A private ORM/factory constructor can itself fulfill a genuine reconstruction contract, however; widening that constructor to a validated factory/test creation surface is not automatically an API leak. Check the new constructor's invariant guards and actual supported consumers rather than imposing a visibility ban.`,
    remediation: `Define the smallest supported consumer-facing contract and make internal implementations inaccessible through the mechanisms the language/build system actually enforces: e.g., package-private Java types, Java modules' exported packages, .NET assembly boundaries, TypeScript \`exports\` maps, or explicit SDK export lists. Move legitimate bootstrap-only concrete references to a composition root. First audit existing users and compatibility promises; deprecate or migrate accidental public entrypoints before restricting them, and test both supported imports and forbidden cross-boundary access. Keep intentionally open extension APIs where real consumers depend on them.

- Keep implementation helpers private or package-internal; export only approved, stable interfaces. For tests, prefer behavioral verification or narrowly scoped internal test access rather than an accidental public commitment.
- If consumers already depend on newly public symbols, plan a compatibility-aware transition instead of silently deleting exports.
- Add export-surface/API snapshots or release-policy checks when public stability is significant.

For a legacy testing seam, keep additional visibility scoped to the test assembly or subclass when appropriate; verify that it does not escape the intended package/public contract, and keep compatibility-aware migration for exports already in use.

When a helper is truly internal, **Hide Method** or an equivalent narrower visibility boundary may be appropriate. Verify generated declarations, import paths, external compatibility and tests before removing public access.`,
    exceptions: `A consciously supported broad API can be valid.

**Clean Architecture source note (Chapter 34):** Simon Brown, 'The Missing Chapter,' in Robert C. Martin's *Clean Architecture* (supplied PDF pp. 235–238; Figures 34.7–34.8), shows that package-by-layer, feature, ports/adapters and component diagrams can collapse into the **same externally accessible dependency graph** when every Java class is public. More restrictive visibility shrinks the possible external dependency surface; module publication can differ from language-level public visibility. This supports AR-017 only where implementation details are unintentionally exposed as consumable contracts, not as a blanket prohibition on public APIs.

- A broad public API is legitimate when explicitly designed and maintained as such.
- Friend-assembly/test access is not identical to public package exports; assess the actual visibility and impact before treating it as this signal.`,
    supportingPublications: [
        'code-complete-2e',
        'unit-testing-principles-practices-patterns',
        'clean-architecture',
        'working-effectively-with-legacy-code',
        'agent05-devblogs-dotnet-ten-months-with-cca-in-dotnet-runtime-14okcyx',
        'agent05-refactoring-hide-method-15kehf2',
        'a-philosophy-of-software-design',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'unit-testing-principles-practices-patterns',
    'clean-architecture',
    'working-effectively-with-legacy-code',
    'company-microsoft',
    'a-philosophy-of-software-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
