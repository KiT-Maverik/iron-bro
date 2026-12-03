import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-018.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-incomplete-build-dependency-graph-produces-stale-artifacts",
    "name": "Incomplete Build Dependency Graph Produces Stale Artifacts",
    "summary": "The build system does not track an input that materially affects a target, so incremental builds can reuse outdated outputs after the input changes.",
    "source": "ai",
    "category": "RLB",
    "areas": [
        "ci-cd"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A build target depends on a source file, generated schema, header, configuration, tool output or other meaningful input, but **that dependency is absent or incorrectly represented in the build system's invalidation graph**. After the input changes, an incremental build reports the target as up-to-date or restores a stale cache entry and ships output generated from the old input. A clean build may succeed, masking the defect during routine incremental development.\n\nMcConnell describes dependency-aware tools such as `make` and `ant` that rebuild affected objects when their headers change. Without correctly representing the input dependencies, manual and incomplete rebuilds can leave inconsistent code artifacts (Ch. 30 §30.3). This signal focuses on the **false reuse of an obsolete artifact**, not overall build speed.",
    "consequences": "- Built binaries, generated clients, types or bundles can disagree with current source and each other.\n- Local runs, CI and releases may behave differently depending on prior cache state or clean-build frequency.\n- Developer changes appear ineffective until a full rebuild or cache purge, creating misleading debugging symptoms.\n- A passing incremental build may validate stale implementation rather than the revised source.",
    "detection": "1. Identify a generated/compiled target and trace **all inputs that affect its output**, including imported source, header/include files, generated assets, compiler flags, tool versions and configuration where relevant.\n2. Compare those inputs with declared task dependencies, auto-discovered imports, file glob patterns and cache keys. Do not assume a manually listed file is the full dependency closure.\n3. Change a **real output-affecting input** in a controlled test and compare the target produced incrementally with the output of a clean build from the same revision and controlled environment. Confirm a stale reuse, skipped task or inconsistent artifact.\n4. Inspect build scripts and graph visualizations for omitted edges, incorrectly scoped inputs, missing generated-file orderings and cache keys that ignore significant options. Confirm that a source change is not already handled by the compiler's own dependency scanner.\n5. Distinguish from **CI-004** (excessive build scope), **CI-007** (monorepo-level orchestration inadequate for a workload), **CI-010** (environment variation), and **TL-002** (brittle hard-coded file enumerations). Multiple may be leads, but the decisive causal mechanism here is a **missing output-affecting dependency** that permits stale reuse.",
    "remediation": "Declare or auto-discover the complete dependency graph at the smallest reliable build boundary. Include relevant generated files, inputs and compiler flags in task invalidation/cache keys; validate generation-before-consumption ordering. Prefer established dependency scanners and build-system features over duplicating an import graph in a custom script. Add a targeted incremental-versus-clean-build regression check for the missing dependency and measure the cost of more conservative invalidation where needed.",
    "exceptions": "A deliberately **always-clean build** need not maintain an elaborate incremental invalidation graph. Some dependencies are runtime-only, do not affect the target, or are intentionally provided by external artifacts with their own versioned contract. Conservative rebuilds may be the simplest safe choice when a precise dependency graph costs more to maintain, as McConnell's Microsoft Word example illustrates (p. 717). Do not report a missing explicit edge that an existing compiler/build backend correctly tracks implicitly.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
