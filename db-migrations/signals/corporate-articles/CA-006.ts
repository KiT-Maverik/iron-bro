import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-006.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-unsafe-issue-auto-closure',
    name: 'Unsafe Issue Auto-Closure',
    summary:
        'Generated changelogs or release metadata translate non-closing issue references into closing keywords before work is verified.',
    source: 'ai',
    category: 'CRS',
    areas: ['repository', 'ci-cd'],
    problem:
        'Automation rewrites a relationship such as `related #123` into `closes #123`, causing GitHub to close the issue even though the requirement remains incomplete or the deployed behavior has not been checked.',
    consequences:
        '- Issue tracking falsely presents unfinished work as complete.\n- Follow-up validation and unfinished requirements become harder to discover.',
    detection:
        "- Trace issue references from the source commit (related, refs, fixes) through generated changelogs, release PR descriptions and the exact body GitHub processes when a PR is merged. Plain text in a standalone changelog does not by itself trigger automatic issue closure.\n- Identify any transformation from a non-closing relationship to a GitHub-recognized closing keyword (closes, fixes, resolves) on a target branch where that keyword is operative.\n- Read the referenced issue's acceptance conditions, ownership and delivery criteria. Confirm that the generated close action contradicts the definition of done; do not infer incompleteness solely from a still-open issue.\n- Reproduce the generator output in a safe fixture or dry run, and verify the resulting PR metadata rather than relying on the input commit text alone.",
    remediation:
        '- Preserve non-closing references through release-note generation. Restrict generated GitHub closing keywords to explicitly authorized issue-completion links, or remove automatic closers from release PR bodies entirely when the generator cannot establish completion.\n- When closing depends on production deployment or manual verification, use a separate verified close step instead of merging a release PR as a proxy for fulfillment.\n- Add regression cases for non-closing related/refs and intentional fixes references across release tooling; check the actual generated PR body and issue state in an isolated repository or mock.',
    exceptions:
        "- Automatic closure is appropriate for fully implemented issues when the target branch and required delivery conditions match the project's definition of done.",
    supportingPublications: ['source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
