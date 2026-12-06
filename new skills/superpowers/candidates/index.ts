
import candidate3 from './test-fixtures-omit-contract-required-fields.js';
import candidate4 from './asynchronous-tests-synchronize-with-arbitrary-delays.js';
import candidate5 from './bug-fix-patches-symptom-without-locating-fault-origin.js';

import candidate7 from './code-review-suggestions-applied-without-contract-verification.js';
import candidate8 from './agent-completion-claims-lack-current-verification-evidence.js';
import candidate9 from './parallel-agents-mutate-the-same-unisolated-workspace.js';

import candidate14 from './test-scope-mismatch-conceals-regressions-outside-target-file.js';

/** Source-only editorial staging. Not imported by DB migrations or runtime. */
export const candidates = [

    candidate3,
    candidate4,
    candidate5,

    candidate7,
    candidate8,
    candidate9,

    candidate14,
] as const;

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
