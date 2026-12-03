import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-003.md; original ID TE-003. */
const signal = {
    slug: 'monolithic-test-files',
    name: 'Monolithic Test Files',
    summary:
        'Test files combine unrelated scenarios, substantial fixtures and mock implementations, increasing navigation and agent context costs.',
    source: 'human',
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
        'Test scenarios and substantial supporting code are colocated without meaningful separation, making it difficult to inspect the relevant behavior independently of unrelated fixtures, mocks or setup.',
    consequences:
        '- Maintainers and agents must navigate unrelated material to understand a failure; unnecessary source text consumes agent context and can obscure the behavior under investigation.',
    detection:
        'Inspect test files for unrelated scenarios, bulky fixture definitions, mock implementations and repeated setup. Assess whether a reviewer can understand a focused scenario without loading unrelated supporting code. Evaluate cohesion and actual context burden, not file length alone.\n\nThe Clean Code testing chapters also distinguish a focused test with small scenario-specific builders from a file that interleaves many unrelated fixture and mock implementations. Verify that extraction improves discoverability and context cost rather than merely moving complexity behind another layer.\n\n**DAMP/DRY readability check (Software Engineering at Google, Chapter 12):** trace the setup, action and independent expected outcome of one representative test through shared fixtures, value helpers and generic validation functions. If essential case-specific inputs or assertions are hidden several calls deep, the suite may optimize repetition at the expense of being understandable when a failure occurs. Prefer small, behavior-named helpers and repetition of a few relevant facts where that makes the expected contract visible. Do not forbid shared test infrastructure, data builders or focused assertion helpers: prove concrete obscurity or fragile coupling, not a subjective code-duplication count.',
    remediation:
        'Group tests by cohesive behaviors. Extract substantial or shared fixtures, mock implementations and reusable setup into appropriately scoped modules, so that tests express relevant preparation, actions and assertions and supporting details can be inspected when needed. Keep the dependencies explicit and avoid unnecessary indirection.\n\nKeep fixture builders and test utilities near their owning tests and expose the significant values in each scenario; avoid a universal test superclass or remote helper that hides its behavioral preconditions.',
    exceptions:
        "Small, scenario-specific fixtures or mocks may be clearer inline. A large file can be appropriate when it has one coherent purpose and extraction would obscure the test's meaning.",
    supportingPublications: ['software-engineering-at-google', 'xunit-test-patterns', 'clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'xunit-test-patterns',
    'clean-code-1e',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
