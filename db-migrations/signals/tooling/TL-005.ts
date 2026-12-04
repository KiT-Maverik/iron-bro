import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-005.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-excessive-log-verbosity',
    name: 'Excessive Log Verbosity',
    summary:
        'Commands emit large volumes of low-value output that obscure actionable diagnostics and consume agent context.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling', 'ci-cd', 'agent-workflows'],
    problem:
        'Local scripts and CI commands emit extensive routine success output, unchanged filenames or other low-value details that are unnecessarily supplied to agents.',
    consequences:
        '- Wastes context budget and obscures actionable diagnostic lines.\n- Increases effort required to locate actual errors.',
    detection:
        'Sample frequent local and CI formatter, build, generator and test output as actually received by the agent; inspect whether supported log-level options, silent/quiet modes or concise reporters are configured. Identify unnecessary repetition and verify that warnings and failure diagnostics remain available.',
    remediation:
        'Use concise success summaries, supported quiet options or appropriate reporters for both local and CI execution. Preserve warnings, failure details and exit status, and retain full diagnostic logs on demand where appropriate. Prefer supported tool options over custom output filtering when sufficient.\n\nThe tooling appendix (p. 198) illustrates a concise one-line report on successful tests and an immediately recognizable pass/fail result. Prefer short success summaries and expanded diagnostics on failure; this supports targeted verbosity reduction, not suppressing warnings, tracebacks, or useful failure evidence.',
    exceptions:
        'Verbose output is appropriate during explicit investigation, and suppressing error diagnostics is not a valid optimization.',
    supportingPublications: ['the-clean-coder'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['the-clean-coder'] as const satisfies readonly SignalSetSlug[];
export default signal;
