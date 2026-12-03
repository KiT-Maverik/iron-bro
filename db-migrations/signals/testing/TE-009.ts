import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-009.md; original ID TE-009. */
const signal = {
    slug: 'missing-targeted-validation-workflow',
    name: 'Missing Targeted Validation Workflow',
    summary: 'Agents lack accessible commands or guidance to run only checks relevant to their modifications.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Local agents lack an accessible mechanism, selection guidance or instructions for running checks relevant to changed functionality and its affected dependencies.',
    consequences:
        '- Agents repeatedly run costly full validation during small iterations, increasing waiting time and slowing implementation feedback.',
    detection:
        'Starting from a representative localized change, examine the agent-facing instructions and runnable commands. Can the agent select a single relevant test, affected package or named feature suite, execute it with valid setup, then escalate to a broader check? Confirm an actual discoverability or invocation problem rather than assuming a custom agent tool is required.\n\nIf native filtering is available but the runner lacks any useful subset, use TE-004. If selected tests fail because of shared order-dependent setup, use TE-020. A documented full-suite command alone is not sufficient when a practical targeted path exists but agents cannot find or invoke it.',
    remediation:
        'Document an executable focused command or runner selector, how to choose it from changed code and dependencies, and when to expand to the affected suite and full validation. Prefer native discovery/selection and preserve all mandatory integration gates. Verify the instructions by invoking the suggested selector on a representative test and confirming it runs independently.',
    exceptions:
        'A full suite may be the appropriate immediate validation when changes affect shared contracts, unknown dependency graphs or cross-package integration. If the repository already exposes discoverable native test selection and the agent can use it reliably, a separate wrapper or automation layer has little value. Targeted checks complement, not replace, required full-suite release gates.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
