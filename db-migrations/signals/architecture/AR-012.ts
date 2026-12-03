import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'dead-code-accumulation',
    name: 'Dead Code Accumulation',
    summary: 'Unused code, types, exports, and configuration remain after architectural changes.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `After a feature or architectural migration, obsolete implementation, exports, generated artifacts or configuration remain reachable in the repository despite having no supported execution path or consumer. The issue is a verified maintenance burden from abandoned code, not merely code that looks old or is rarely executed.`,
    consequences: `- Developers and agents can mistake obsolete implementations for supported examples and reintroduce removed behavior.
- Unused dependencies and configuration can complicate maintenance, change-impact analysis or packaging when they remain in active build inputs.`,
    detection: `Choose a suspected obsolete symbol or artifact and trace imports, call sites, package exports, build entrypoints, CLI invocations, feature gates and generated-code references. For public APIs, check downstream consumers and compatibility commitments; for dynamically loaded code, check registration, reflection, framework discovery and deployment configuration. Confirm the code is genuinely unsupported and retaining it imposes a concrete navigation, dependency or maintenance cost. A zero-reference IDE search alone is not proof.

Distinction: RG-CS-016 in the open Refactoring.Guru PR #30 covers individual unused symbols and branches. This signal is most useful for accumulated abandoned paths and their repository-level migration or maintenance costs. Do not report both IDs for the same obsolete code without separately actionable evidence.

**Lava Flow (Brown et al., Chapter 5):** Inspect old proof-of-concept branches, commented-out implementations, unused interfaces and partially abandoned trial approaches that were carried into maintained code. Reconstruct how the current build and runtime select behavior; distinguish obsolete artifacts from migration/rollback support, reflective entrypoints or intentionally retained research fixtures. Only treat uncertain historical code as dead after consumer and compatibility evidence is established. The same book distinguishes throwaway prototypes from production assets.`,
    remediation: `Remove confirmed unused paths and their now-unnecessary dependencies or configuration in a scoped change. Preserve compatibility shims if still contractually required, and verify build, tests, exports and any dynamic registration points after removal. Where external usage is uncertain, deprecate or instrument before deletion rather than treating absence of internal references as decisive.`,
    exceptions: `Framework discovery, reflection, external APIs, migration/rollback paths and deliberately retained compatibility behavior may make apparent dead code active. Rarely exercised error-handling or disaster-recovery paths are not dead simply because tests or local callers do not reach them.`,
    supportingPublications: ['working-effectively-with-legacy-code', 'antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'working-effectively-with-legacy-code',
    'antipatterns-1998',
] as const satisfies readonly SignalSetSlug[];
export default signal;
