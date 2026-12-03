import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-027.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-semantics-breaking-command-rewriting',
    name: 'Semantics-Breaking Command Rewriting',
    summary:
        'An agent hook or command wrapper rewrites a shell invocation in a way that changes predicates, failure behavior or output meaning.',
    source: 'ai',
    category: 'CRS',
    areas: ['tooling', 'ci-cd', 'tests'],
    problem:
        'A tool intended to compress or optimize command output transforms a developer/agent command and fails to preserve its functional semantics. In a JetBrains evaluation, an rtk hook rewrite of compound `find` predicates yielded usage errors and retries. Similar issues could arise from altered exit codes, quoting, pipe processing or command substitution.',
    consequences:
        '- Automated checks can fail, skip work or report misleading success after a transformation.\n- Extra retries, misdiagnosis and task cost can increase, and incorrect output may be treated as authoritative.',
    detection:
        "- Capture the agent's original command and the exact wrapper/hook output or replacement command. Reproduce supported cases with nested quotes, compound predicates, pipes, command substitution, nonzero exit status and unusual filenames.\n- Run old and rewritten commands in a safe fixture and compare matched records, ordering when contractual, side effects, stdout/stderr and exit codes. Confirm the wrapper is active on the affected path.\n- Report a proven semantic difference or a silent rewrite of unsupported syntax; reduced token savings or changed whitespace alone is not this defect.",
    remediation:
        '- Preserve original command semantics, disable rewriting for unsupported syntax, and keep an auditable original/rewrite pairing.\n- Add a differential test suite for edge-case shell grammar and fail closed when rewriting cannot be guaranteed.',
    exceptions:
        '- Deliberately different commands are legitimate when the caller explicitly requested the change.\n- Pure output compression is not a defect if downstream consumers receive the required meaning and statuses intact.',
    supportingPublications: ['article-jetbrains-07-rtk-claude-code-token-savings'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-jetbrains'] as const satisfies readonly SignalSetSlug[];
export default signal;
