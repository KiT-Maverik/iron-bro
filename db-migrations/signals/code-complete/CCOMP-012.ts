import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-012.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-branch-coverage-masks-untested-definition-use-combinations",
    "name": "Branch Coverage Masks Untested Definition-Use Combinations",
    "summary": "Tests execute each branch but miss consequential combinations of data definitions and downstream uses that can expose different behavior.",
    "source": "ai",
    "category": "TST",
    "areas": [
        "tests"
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
    "problem": "A test suite covers the true and false outcomes of individual conditions, yet does not exercise **consequential combinations of where a value is defined and where it is subsequently used**. For example, one condition chooses input A versus B, and a later independent condition chooses addition versus subtraction. Two tests might execute both branches of each condition while covering only A→addition and B→subtraction; A→subtraction and B→addition are never verified. A defect involving one of those relationships can survive despite apparently complete branch coverage.\n\nThis is a test-design weakness **only where a reachable, contract-significant definition-use combination lacks an effective verification path**. The existence of multiple conditions or less-than-complete combinatorial coverage is not sufficient evidence.",
    "consequences": "- Bugs depending on interactions between independently selected inputs and downstream operations survive branch-complete test suites.\n- Coverage dashboards give a misleading impression that all meaningful data behaviors have been checked.\n- A refactor changing the source or lifetime of a value can regress an untested consumer while every statement continues to execute in other tests.\n- The missing combinations can conceal stale values, incorrect initialization, unexpected dependencies or wrongly applied transformations.",
    "detection": "1. Identify important values assigned in alternative branches and consumed later under independent branches or control decisions.\n2. Construct a small **definition-use matrix** (or equivalent feasible path/data-flow model): record the definitions that can reach each consequential use and the relevant domain outcomes.\n3. Compare this matrix against existing tests and test data, rather than relying on line or branch percentages alone. In McConnell's Ch. 22 example, two tests can cover both `if` outcomes while leaving two of the four independent definition/use combinations uncovered.\n4. Confirm that the missing pairs are **reachable**, materially distinct for the supported contract and not already verified by property tests, higher-level tests, static proofs or stronger guarantees.\n5. Avoid requesting the Cartesian product of every condition: use risk, equivalence partitioning, data-flow feasibility and behavioral effect to select needed cases. Identify specific gaps with explicit inputs and expected outcomes.\n\n**Overlap:** `TE-015` covers gaming coverage metrics through weak or irrelevant tests; this signal concerns *missing feasible cross-branch data-flow relationships despite genuine branch execution*. `TE-017` concerns omitted error/boundary paths; `TE-030` concerns absent machine-verifiable outcomes. Do not report both for the same omitted scenario unless they identify independently actionable causes.",
    "remediation": "Add focused tests for the missing consequential definition-use pairs with independent assertions and realistic inputs, or introduce a stronger property/contract check that covers those relationships. Where complex combinations make tests intractable, simplify data ownership and branch structure without changing required behavior. Use coverage and mutation results as diagnostic aids, not proofs of correctness.",
    "exceptions": "An infeasible combination, a combination guaranteed equivalent by the domain, or a relationship already proved or verified through a stronger test does not require another test. Simple pipelines with only one reachable definition-use pair are outside scope. Not every combination of unrelated conditions deserves exhaustive coverage.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
