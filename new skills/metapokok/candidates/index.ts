import type { ReviewedSignalSeed } from '../../../db-migrations/importCatalog.js';

import candidate0 from './agent-documentation-sprawl.js';
import candidate1 from './caller-owned-module-complexity.js';
import candidate2 from './domain-documentation-implementation-drift.js';
import candidate3 from './duplicated-agent-instructions.js';
import candidate4 from './excessive-always-loaded-context.js';
import candidate5 from './excessive-module-fragmentation.js';
import candidate6 from './hidden-interface-preconditions.js';
import candidate7 from './hidden-mandatory-agent-instructions.js';
import candidate8 from './horizontal-slice-test-suite.js';
import candidate9 from './hypothetical-extension-point.js';
import candidate10 from './implementation-coupled-test.js';
import candidate11 from './implementation-polluted-domain-glossary.js';
import candidate12 from './implicit-invocation-order.js';
import candidate13 from './inconsistent-domain-vocabulary.js';
import candidate14 from './internal-collaborator-mocking.js';
import candidate15 from './internally-constructed-dependencies.js';
import candidate16 from './leaky-module-boundary.js';
import candidate17 from './lossy-agent-handoff.js';
import candidate18 from './mismatched-skill-invocation-mode.js';
import candidate19 from './missing-architectural-decision-rationale.js';
import candidate20 from './missing-automated-quality-guardrails.js';
import candidate21 from './negative-only-agent-steering.js';
import candidate22 from './no-op-agent-instructions.js';
import candidate23 from './non-exhaustive-agent-completion-criteria.js';
import candidate24 from './non-independent-test-oracle.js';
import candidate25 from './orphaned-agent-context-pointer.js';
import candidate26 from './overloaded-domain-terminology.js';
import candidate27 from './partial-requirement-implementation.js';
import candidate28 from './pass-through-abstraction.js';
import candidate29 from './private-implementation-testing.js';
import candidate30 from './project-convention-violation.js';
import candidate31 from './redundant-environment-documentation.js';
import candidate32 from './scattered-agent-instructions.js';
import candidate33 from './shallow-module.js';
import candidate34 from './specification-implementation-mismatch.js';
import candidate35 from './stale-agent-instructions.js';
import candidate36 from './tautological-test.js';
import candidate37 from './test-verification-side-channel.js';
import candidate38 from './testability-only-extraction.js';
import candidate39 from './unenforced-package-boundaries.js';
import candidate40 from './unreproduced-regression-fix.js';
import candidate41 from './unrequested-functionality.js';
import candidate42 from './untested-module-composition.js';
import candidate43 from './unversioned-agent-knowledge.js';
import candidate44 from './vague-agent-completion-criteria.js';
import candidate45 from './weak-skill-invocation-trigger.js';

/** Candidate-only registry: deliberately not imported by db-migrations. */
export const candidates = [
    candidate0,
    candidate1,
    candidate2,
    candidate3,
    candidate4,
    candidate5,
    candidate6,
    candidate7,
    candidate8,
    candidate9,
    candidate10,
    candidate11,
    candidate12,
    candidate13,
    candidate14,
    candidate15,
    candidate16,
    candidate17,
    candidate18,
    candidate19,
    candidate20,
    candidate21,
    candidate22,
    candidate23,
    candidate24,
    candidate25,
    candidate26,
    candidate27,
    candidate28,
    candidate29,
    candidate30,
    candidate31,
    candidate32,
    candidate33,
    candidate34,
    candidate35,
    candidate36,
    candidate37,
    candidate38,
    candidate39,
    candidate40,
    candidate41,
    candidate42,
    candidate43,
    candidate44,
    candidate45,
] as const;

export const candidateSlugs = candidates.map((candidate) => candidate.slug);

/** Ready for the trusted importReviewedCatalog input shape AFTER acceptance, publications registration,
 * and explicitly assigned set memberships. Intentionally no live setSlugs at the candidate stage.
 */
export const candidateImportEntries = candidates.map((signal) => ({
    signal,
    setSlugs: [] as string[],
    sourcePath: `new skills/metapokok/candidates/${signal.slug}.ts`,
})) satisfies readonly ReviewedSignalSeed[];
