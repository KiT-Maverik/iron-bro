import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-017.md; original ID TE-017. */
const signal = {
    slug: 'missing-negative-path-coverage',
    name: 'Missing Negative Path Coverage',
    summary: 'Tests cover success paths while ignoring relevant errors, limits, and invalid inputs.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Tests cover normal outcomes but omit material invalid inputs, boundaries or error-handling guarantees that are reachable under the supported contract.',
    consequences:
        '- A malformed input, unexpected state transition or dependency failure can reach production without verification of rejection, rollback or information-disclosure behavior.\n- A happy-path-only suite may falsely suggest that validation rules and error contracts work; a test with several simultaneously invalid fields can pass for the wrong reason.\n- Unverified limits and partial-failure cases can turn an otherwise routine operational interruption into data inconsistency, unavailable service or unintended exposure.',
    detection:
        "**Invalid and extreme inputs (Secure by Design, Chapter 12):** Look beyond normal/boundary values to materially reachable invalid or extreme inputs that stress parsers, log formatters, database queries and downstream failure handling. Domain-validated input does not eliminate dependency timeouts or exceptions; test those when they affect confidential data or availability. Chapter 14 treats penetration-testing feedback as a source of regression scenarios, not a reason to assert that every project must run a particular test cadence.\n\n**Domain-boundary test selection (Secure by Design, Chapter 8):** Derive positive nominal, near-boundary, forbidden boundary and actively malformed inputs from the *real domain grammar*, not a generic standard alone. Exercise zero/negative/max counts, allowed/disallowed state transitions, encoding and lexical cases, and invalid data crafted to resemble valid data when consequential. For validator-specific tests, vary one criterion from a known-valid fixture to prove the intended invariant actually rejects it; don't interpret a broad failing fixture as evidence that each rule was checked.\nDerive consequential invalid-input, boundary and operational failure scenarios from the supported contract. Compare those requirements against tests, including collaborator errors delivered as indirect inputs. Determine whether a missing case is both reachable and important; branch execution alone is not verification.\n\nFor distinct validation rules, start from one known-valid fixture and change **one relevant attribute** at a time, so rejection of an unrelated bad field cannot masquerade as coverage. Use a deliberately failing stub to exercise material collaborator-error handling. For database-owned constraints, verify their rejection behavior against a compatible engine and avoid duplicating the same missing contract under SQLA-025.\n\n*Clean Code* contrasts successful acceptance examples with targeted QA failure cases; its Roman-numeral example omits a consequential invalid input even though other examples pass. Check negative-case selection against the independently established domain grammar, not just existing implementation branches.\n\nBrown et al.'s subsystem integration discussion supplies another diagnostic boundary: verify that material cross-component failure states and partial-effect guarantees are covered at a suitable integration level. Requiring a specific number of end-to-end tests or reporting a management label alone is not evidence of a missing negative-path contract.",
    remediation:
        'Add focused negative scenarios chosen from domain invariants and credible failure modes, with explicit assertions of error semantics and any required absence of partial side effects. Use individually reported parameterized cases when appropriate. Keep unrelated fixture fields valid and controlled, and verify database-owned rules at the real-engine boundary where necessary; do not chase impossible branches or numeric coverage targets.\n\nFor every newly identified material failure class, verify a representative broken implementation is rejected by an assertion on the intended externally observable outcome.',
    exceptions:
        '- An impossible branch or input excluded by a proven upstream invariant need not have redundant local negative tests.\n- Property-based tests, contract tests and validated framework guarantees can cover important failures without one handwritten test per condition.\n- Prioritize reachable, consequential failure classes; omitting cosmetic or low-risk permutations is not automatically insufficient coverage.',
    supportingPublications: [
        'secure-by-design',
        'unit-testing-principles-practices-patterns',
        'release-it-1e',
        'sql-antipatterns',
        'xunit-test-patterns',
        'clean-code-2e',
        'source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned',
        'antipatterns-1998',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'unit-testing-principles-practices-patterns',
    'release-it-1e',
    'sql-antipatterns',
    'xunit-test-patterns',
    'clean-code-2e',
    'antipatterns-1998',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
