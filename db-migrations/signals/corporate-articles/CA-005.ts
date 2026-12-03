import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-005.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-false-green-release-automation',
    name: 'False-Green Release Automation',
    summary: 'A release job reports success despite not producing the required tag, release or publication outcome.',
    source: 'ai',
    category: 'RLB',
    areas: ['ci-cd', 'tooling'],
    problem:
        'The job exits with code zero even when an internal step logs a parsing error, stops processing, or omits expected output artifacts. A green CI status is mistaken for evidence of a successful release.',
    consequences:
        '- Tags and release PRs stop appearing while the pipeline still looks healthy.\n- Operators and agents can miss several releases before detecting the gap.',
    detection:
        "- Establish the release job's intended postconditions for the given inputs (tag, release PR, artifact, publication, deployment revision, or an explicitly valid no-op).\n- Trace the action's exit code, logs, parser failures and emitted outputs. Compare the green status with the actual postconditions, not with the mere execution of a step.\n- Exercise a known-invalid input and a valid release candidate in a safe test workflow; verify errors fail or clearly block the job and valid inputs produce the promised artifact.\n- Report only when the workflow asserts release success despite a required missing outcome; investigate CA-004 instead if the root cause is an upstream format mismatch, and avoid duplicate findings.",
    remediation:
        '- Assert expected postconditions, and promote actionable tool errors to failed status.\n- Add reconciliation checks or alerts for stale release state and missing expected artifacts.',
    exceptions:
        '- A successful no-op run is valid when no release is due; calculate expectations from actual inputs before flagging.\n- Avoid duplicating CA-004 for the same underlying producer-consumer defect.',
    supportingPublications: ['source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
