import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/dispensables/dead-code.md; historical RG-CS-016 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-dead-code',
    name: 'Dead Code',
    summary:
        'Unused or unreachable implementation remains after its last supported execution or contractual consumer disappears.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A variable, parameter, field, function, class, file or conditional branch is left behind after a feature is removed or logic changes. The key is absence of supported runtime or contract use, not age or lack of obvious local references. An unreachable conditional can also indicate a mistaken assumption rather than harmless residue.',
    consequences:
        'Obsolete paths obscure available capabilities, leave unnecessary dependencies or misleading APIs, and may lead future developers or agents to extend discarded behavior. Dead branches can hide missing coverage or contradictions in control flow.',
    detection:
        'Chapter 28 describes a retired trading algorithm still deployed behind a flag. Although the author calls it dead code, it was **operationally reachable** through an older flag interpretation. Determine whether the implementation is truly unsupported and unreachable or still an active legacy compatibility path. For a repurposed control activating that older path across releases, **CC-058** diagnoses the narrower release hazard. Do not mistake a flag-off default for proof that a branch can never execute.\nCombine static reference search, reachability analysis and IDE diagnostics with an inventory of entrypoints, reflection, dynamic imports, configuration, public consumers and deployments. Prove that the symbol or branch has no supported user; a string reference or externally invoked export may escape static analysis. Distinguish **AR-012** (dead-code accumulation) and **AR-019** (incomplete migration cleanup), which focus on broader repository and migration consequences; do not file multiple findings for the same obsolete symbol.',
    remediation:
        'Delete verified unused variables, methods, branches and files; apply **Remove Parameter** to a truly redundant argument. If an obsolete class remains in a hierarchy, **Inline Class** or **Collapse Hierarchy** can simplify it after confirming substitutability and clients. Remove associated tests only if they solely cover unsupported behavior, then run affected builds, entrypoint tests and compatibility checks. Preserve history in version control rather than commenting out old code. Chapter 5 distinguishes a private, temporary debugging technique from committed commented-out code that falsely appears to retain a supported option; if a disabled path is intentionally retained for a concrete rollout/compatibility reason, document that rationale rather than treating it as automatic dead code.\n\nA truly unused argument can be removed with **Remove Parameter** after checking positional calls, generated bindings, overrides, public callers and serialization contracts. **Collapse Hierarchy** is suitable only when a class layer contributes no distinct behavior or contract; locally absent references are not proof that a published subtype is unsupported.',
    exceptions:
        'Plugin entrypoints, reflective consumers, external packages, rollout flags and backward-compatibility commitments may make locally unreferenced code live. If evidence is incomplete, describe the uncertainty rather than recommending deletion.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-smells-dead-code',
        'refactoring-guru-remove-parameter',
        'refactoring-guru-collapse-hierarchy',
        'clean-code-2e',
        'antipatterns-1998',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
