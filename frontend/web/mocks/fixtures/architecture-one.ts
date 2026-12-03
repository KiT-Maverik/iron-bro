/* Development-only fixtures transcribed from the existing signals Markdown catalog. */
import type { PublicSignal } from '@iron-bro/contracts/api';

export const architectureSamplesOne = [
    {
        id: 'AR-001',
        name: 'Unnecessary Relative Import Complexity',
        summary:
            'Missing or inconsistently configured import aliases and package entrypoints lead to unnecessarily deep relative imports.',
        source: 'human',
        category: 'architecture',
        areas: ['tooling'],
        architectureStyles: [],
        languages: ['typescript', 'javascript'],
        frameworks: [],
        runtimes: [],
        ecosystems: ['npm'],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Imports traverse multiple directory levels or expose internal package paths where stable, appropriately scoped aliases or package entrypoints would provide clearer references. Missing or inconsistent alias configuration can contribute to this complexity.',
        consequences:
            '- Deep relative paths obscure module relationships, increase navigation effort and make directory restructuring more fragile.',
        detection:
            'Inspect import paths and the applicable TypeScript configuration, including compilerOptions.paths where relevant. Identify recurring deep relative imports within packages and imports across package boundaries. Assess whether established aliases or package entrypoints would meaningfully improve readability and stability. Check that the compiler, runtime, bundler and test runner resolve the selected import convention consistently.',
        remediation:
            'Configure appropriate import aliases for recurring internal paths where supported by the toolchain. Use intended public package entrypoints across package boundaries rather than aliases that bypass them. Keep simple local relative imports where they are clearer. Ensure alias resolution works in all relevant execution environments; TypeScript path mappings alone do not rewrite emitted imports.',
        exceptions:
            'Local relative imports are often simplest for nearby files and cohesive modules. A shallow project may not benefit from aliases. Deep paths or the absence of tsconfig paths alone do not establish a defect; native package imports, workspace entrypoints and other supported resolution mechanisms can be equally appropriate.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-002',
        name: 'Missing Environment Boundaries',
        summary:
            'Server-only and client-safe capabilities or contracts are not separated by enforceable environment boundaries.',
        source: 'human',
        category: 'security',
        areas: ['cross-cutting'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Packages expose server-only capabilities, internal implementation or environment-specific dependencies through interfaces consumed by incompatible environments, such as browser clients. The boundary is missing or insufficiently enforced.',
        consequences:
            '- Client builds can acquire incompatible dependencies or unintended implementation code. Sensitive information or privileged capabilities may be exposed if the boundary is not enforced.',
        detection:
            'Trace public package entrypoints, direct and transitive imports, type-only imports and actual runtime bundles across client/server boundaries. Check whether client-facing consumers can reach server-only modules and whether import restrictions or build checks prevent invalid dependencies.',
        remediation:
            'Separate client-safe contracts and shared pure functionality from server-only implementation through coherent modules or package entrypoints and enforce their intended dependency boundaries. Use type-only imports when only static types are needed; verify emitted runtime dependencies. Server-side authorization must remain enforced independently of package structure.\n\nDistinction: AR-003 concerns unnecessary build-time logic entering production runtime even when that logic is technically compatible with the environment. AR-022 concerns unjustified proliferation of entrypoints, not purposeful environment separation.',
        exceptions:
            'Shared pure libraries and public contracts may legitimately serve both environments. Separate entrypoints are unnecessary when existing module boundaries reliably enforce the same distinction.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-003',
        name: 'Build-Time Logic Leakage into Runtime',
        summary:
            'Authoring-time, generation or build-only validation logic enters production runtime without a runtime requirement.',
        source: 'human',
        category: 'architecture',
        areas: ['tooling'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Production runtime imports or bundles authoring-only materializers, schema-validation logic or generation machinery that is unnecessary for its actual responsibilities.',
        consequences:
            '- Runtime dependency footprint and bundle complexity increase, and runtime consumers become coupled to authoring-time implementation.',
        detection:
            'Trace imports from runtime consumers to authoring, generation and validation modules. Distinguish erased type-only imports from value imports and runtime schemas, and inspect the actual emitted dependency graph or bundle before claiming runtime leakage. Determine which validation is required at runtime and which belongs exclusively to an earlier boundary.',
        remediation:
            'Separate authoring/build implementation from runtime contracts and publish the required generated data or artifacts. Expose static types through suitable type-only interfaces when sufficient, and retain only the runtime validators needed for actual runtime boundaries.\n\nDistinction: AR-002 concerns incompatible or privileged environment capabilities; this pattern concerns unnecessary lifecycle-stage dependencies even when browser-compatible.',
        exceptions:
            'Runtime schema validation, generation or transformation is appropriate when required by the product or a runtime trust boundary. Sharing a static TypeScript type does not itself imply that its originating validation implementation is shipped to the client.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-004',
        name: 'Non-Idiomatic Project Structure',
        summary:
            'Project layout disregards meaningful stack conventions without a useful reason, reducing predictability.',
        source: 'human',
        category: 'architecture',
        areas: ['cross-cutting'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Repository or application layout disregards meaningful conventions of its chosen language, framework or project type without a justified alternative. Entrypoints, source modules and major responsibilities lack a predictable organization.',
        consequences:
            '- Contributors and agents cannot rely on familiar navigation conventions and must spend additional effort rediscovering the project structure.',
        detection:
            'Compare repository directories, entrypoints, module organization and naming with applicable stack conventions and documented local architecture. Determine whether substantial responsibilities are organized predictably or accumulated in arbitrary locations or a single file. Investigate the resulting navigation or maintenance burden rather than treating a missing directory as sufficient evidence.',
        remediation:
            "Establish a coherent, predictable structure appropriate to the project's stack and scale. For example, a React application may separate source code, components and hooks using a layer-based or feature-based layout. Document justified deviations when necessary.\n\nDistinction: AR-005 concerns decomposition of independent responsibilities into meaningful units; FE-001 concerns monolithic UI components. A predictable directory structure alone does not resolve either issue.",
        exceptions:
            'A single-file prototype, small application, framework-prescribed layout or coherent feature-based architecture may be appropriate. No particular folder name, including src, components or hooks, is universally required.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-005',
        name: 'Insufficient Functional Decomposition',
        summary:
            'Functions, utilities or modules combine independently meaningful responsibilities without suitable interfaces or boundaries.',
        source: 'human',
        category: 'architecture',
        areas: ['frontend', 'tests'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'A function, utility or module combines several separable responsibilities that have distinct inputs, outputs, dependencies or reasons to change, without meaningful internal or module-level boundaries.',
        consequences:
            '- Maintenance and debugging require understanding unrelated behavior; focused testing and reuse become harder, and agents may load unnecessary implementation context.',
        detection:
            'Inspect large or complex functions, utilities and modules for independent responsibilities, unrelated dependencies, mixed orchestration and substantive operations, and behavior that could be exercised separately. Assess cohesion, coupling and change boundaries rather than using file length or function count alone.',
        remediation:
            'Extract meaningful functions or cohesive modules with explicit contracts. Where appropriate, place independent operations in separate files and retain a thin coordinating utility. Make independently meaningful behavior accessible to focused tests without unnecessarily expanding the public package API.\n\nDistinction: FE-001 concerns UI-specific decomposition; AR-004 concerns predictable project layout; TE-006 concerns the resulting inability to test meaningful behavior independently. Avoid reporting the same underlying defect repeatedly without distinct evidence.',
        exceptions:
            'Keeping tightly coupled logic together can improve clarity. Small local helpers, coherent orchestration and operations with no independent contract need not be extracted or placed in separate files.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-006',
        name: 'Architectural Inconsistency',
        summary:
            'Equivalent responsibilities follow unjustifiably different implementation patterns, naming and code organization, providing contradictory examples to coding agents.',
        source: 'human',
        category: 'architecture',
        areas: ['documentation'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Modules with equivalent responsibilities follow inconsistent architectural patterns, implementation approaches, file naming or code organization without a meaningful domain, lifecycle or runtime justification. Agents that use existing implementations as reference examples receive contradictory guidance even when individual modules work correctly.',
        consequences:
            '- Agents may select and reproduce an incidental, exceptional or obsolete pattern instead of the intended convention.\n- Inconsistent implementations increase the effort needed to infer repository conventions, navigate code, review changes and maintain equivalent modules.\n- Reproduction of conflicting examples can compound architectural divergence over successive changes.',
        detection:
            'Compare representative modules with equivalent responsibilities for differences in implementation patterns, naming, file organization and contracts. Establish whether differences serve genuine requirements or represent unjustified divergence. Examine which existing files an agent would plausibly use as examples for new work and whether those examples communicate consistent conventions. Treat conflicting examples as a risk signal without claiming a measured effect on agent accuracy.\n\nDistinction: AR-004 concerns predictable project structure relative to stack conventions; AR-007 concerns the ability to identify authoritative reference implementations. Architectural inconsistency can exist even when canonical examples are documented, and missing canonical examples can occur without significant inconsistency.',
        remediation:
            'Unify conventions and implementation patterns for equivalent responsibilities where justified. Align existing implementations, naming and code organization with the intended architecture, and identify maintained reference examples when needed. Keep genuinely distinct architectural approaches explicit and scoped rather than imposing uniformity across unrelated domains.',
        exceptions:
            'Different domains, performance needs, runtime environments or other meaningful constraints can justify different patterns. Transitional inconsistencies during a documented migration may be acceptable when canonical and legacy approaches are clearly distinguished. Uniformity is not an end in itself.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-007',
        name: 'Missing Canonical Implementation Examples',
        summary: 'Agents cannot identify which existing implementation is an authoritative pattern to follow.',
        source: 'human',
        category: 'architecture',
        areas: ['documentation'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: 'A repository offers several plausible implementations but no clear canonical example.',
        problem: 'The repository does not identify authoritative implementation examples for new work.',
        consequences: '- Agents copy an outdated or exceptional implementation as a default.',
        detection:
            'For a representative new entity, determine whether an agent can locate a maintained reference implementation and distinguish it from exceptional or legacy examples.',
        remediation:
            'Point to maintained representative implementations instead of elaborating huge procedural prompts.',
        exceptions: 'A simple unique implementation may be self-evident.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-008',
        name: 'Parallel Implementations',
        summary: 'New implementations duplicate functionality already available in the repository.',
        source: 'ai',
        category: 'architecture',
        areas: ['cross-cutting'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem: 'A new component or service duplicates a function already implemented elsewhere.',
        consequences: '- Both versions diverge and future fixes must be made twice.',
        detection: 'Search for preexisting implementations before accepting apparently duplicate code.',
        remediation: 'Reuse or consolidate the established implementation after verifying equivalent requirements.',
        exceptions: 'Distinct implementations are justified by runtime boundaries or deliberately different contracts.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'AR-009',
        name: 'Premature Abstraction',
        summary: 'Generic abstractions are introduced before multiple valid use cases justify them.',
        source: 'ai',
        category: 'architecture',
        areas: ['cross-cutting'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem: 'An abstraction is created before diverse real consumers demonstrate its value.',
        consequences: '- Simple modifications require navigating an unnecessary generic layer.',
        detection: 'Trace generic abstractions to real independent consumers rather than speculative extension.',
        remediation: 'Introduce abstractions only after real variation justifies their interface and cost.',
        exceptions: 'A carefully scoped abstraction may be justified by a clear near-term requirement.',
        supportingPublications: null,
        reporter: null,
    },
] satisfies PublicSignal[];
