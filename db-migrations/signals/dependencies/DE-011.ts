import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-011.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-excessive-transitive-dependency-footprint',
    name: 'Excessive Transitive Dependency Footprint',
    summary: 'Small features pull in disproportionate transitive dependencies.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['dependencies', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A feature needs one narrow capability but its selected package, framework or adapter obliges the application to install, bundle, load or operate a much broader transitive dependency graph. Some of that graph is **not needed for the supported feature** yet increases a real build, distribution, maintenance, security or operational burden. The issue is an avoidable dependency footprint with demonstrated consequences, not a large lockfile or package count by itself.',
    consequences:
        "- Runtime packages or services that are unnecessary for the feature may increase deployable size, cold start, attack exposure or patch obligations, where they are actually shipped and reachable.\n- Unrelated transitive upgrades may force compatibility work, rebuilds or coordinated deployments even though the feature's contract has not changed.\n- Build-time tooling and optional integrations can increase installation or CI costs without affecting production runtime; assess these separately rather than automatically claiming runtime exposure.",
    detection:
        "1. Select a concrete narrow feature and trace its direct dependency to the **resolved transitive graph** (lockfile, build graph and package manifest). Separate production-shipped, dynamically loaded, development-only, optional and tree-shaken dependencies.\n2. Identify which packages, native libraries or services the feature actually uses. Trace why the remaining dependencies are present: framework defaults, eager plugin loading, bundled integrations, peer dependencies or another consumer.\n3. Confirm attributable cost or risk with evidence: artifact size, runtime loading, rebuild/redeployment propagation, upgrade conflicts, relevant vulnerable _reachable_ code, service lifecycle requirements or measured CI/install time. An unused transitive package is not automatically an exploitable vulnerability.\n4. Compare supported alternatives—selective imports, optional integrations, lighter packages, an adapter boundary or no change—and account for feature parity, maintenance, license and migration costs. Flag only a disproportionate burden that a realistic alternative can meaningfully reduce.\n\n**Overlap:** CA-001 concerns a consumer unnecessarily depending on **unused provider capabilities or declarations**, even without a large dependency graph. DE-011 concerns the **excess transitive footprint and its actual cost**. If the same framework edge explains both, report the more specific confirmed consequence instead of two findings.\n\n**Published declaration leakage (Effective TypeScript, Item 70):** inspect `.d.ts` files of a library intended for multiple runtimes. A public signature importing Node-only `Buffer`/Node declarations can force a browser-only consumer to install `@types/node` even when the operation needs only a narrow `toString(encoding?: string): string` structural contract. Verify from a representative consumer's install/type-check that the dependency is unnecessary and creates measurable compatibility or maintenance cost, not merely that the source internally imports Node APIs. Consider a small structurally compatible exported interface when it faithfully captures the required capability; do not pretend a structural mirror is equivalent to runtime `Buffer` identity, binary properties or richer Node behavior. Test both intended consumer environments. This is a published-type dependency footprint, not a reason to erase essential public platform semantics.\n\n**Transitive-network check (Software Engineering at Google, Chapter 21):** inspect the entire resolved dependency graph induced by a proposed direct dependency, not just its manifest entry. Identify avoidable maintenance or compatibility burden caused by the transitive closure, including incompatible shared lower-level requirements. Distinguish a genuinely conflicting diamond dependency (prefer DE-007) from a large but compatible and justified graph. Assess specific feature value, ownership and update cost rather than prohibiting dependencies based on package count.",
    remediation:
        'Remove an unused direct dependency or disable an unnecessary integration when supported; switch to targeted imports, lazy/optional loading or a lighter compatible implementation when that demonstrably reduces the shipped or maintained graph. Where the framework contract itself forces baggage, isolate it behind a stable adapter or change provider only if the benefit exceeds migration cost. Re-evaluate lockfiles, built artifacts, real runtime paths and dependency security scans after changes, and run behavior/integration tests to prove feature equivalence. Do not invent a custom package infrastructure or rewrite a stable working feature solely to reduce dependency counts.',
    exceptions:
        'Large transitive trees can be acceptable for substantial functionality.\n\n**Clean Architecture source note (Chapter 10):** Robert C. Martin, _Clean Architecture_, Chapter 10 (supplied PDF pp. 81–82, Figure 10.3), describes `System S → Framework F → Database D`: unused capabilities of `D` may still propagate redeployment or failure risk to `S`. This reinforces examining unnecessary **transitive baggage** for this pre-existing dependency-footprint signal. It does **not** establish that every framework/database dependency is unusually large or should be removed; assess the actual dependency graph and project cost.',
    supportingPublications: ['software-engineering-at-google', 'clean-architecture', 'effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'clean-architecture',
    'effective-typescript-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
