import candidate0 from './test-expected-values-recomputed-from-production-logic.js';
import candidate1 from './test-assertions-observe-mocks-instead-of-system-behavior.js';
import candidate2 from './mocked-dependencies-hide-required-side-effects.js';
import candidate3 from './test-fixtures-omit-contract-required-fields.js';
import candidate4 from './asynchronous-tests-synchronize-with-arbitrary-delays.js';
import candidate5 from './bug-fix-patches-symptom-without-locating-fault-origin.js';
import candidate6 from './unsafe-fallback-path-propagates-to-mutating-command.js';
import candidate7 from './code-review-suggestions-applied-without-contract-verification.js';
import candidate8 from './agent-completion-claims-lack-current-verification-evidence.js';
import candidate9 from './parallel-agents-mutate-the-same-unisolated-workspace.js';
import candidate10 from './agent-task-handoff-omits-required-interfaces-or-acceptance-tests.js';
import candidate11 from './agent-work-resumption-lacks-durable-task-checkpoints.js';
import candidate12 from './agent-skills-deployed-without-behavioral-validation.js';
import candidate13 from './implementation-plans-describe-steps-without-verifiable-results.js';
import candidate14 from './test-scope-mismatch-conceals-regressions-outside-target-file.js';

/** Source-only editorial staging. Not imported by DB migrations or runtime. */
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
] as const;

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
