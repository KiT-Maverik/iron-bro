import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Human-reported CI automation gap: formatting must be remediated in the PR before merge. */
const signal = {
    slug: 'ci-formatting-autofix-deferred-until-after-merge',
    name: 'Pre-Merge CI Formatting Autocorrection Missing',
    summary:
        'A project has a configured formatter but its PR workflow cannot automatically apply and commit formatting fixes before integration, causing recurrent manual repair or bulk post-merge formatting churn.',
    source: 'human',
    category: 'EFC',
    areas: ['ci-cd', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ['prettier', 'github-actions'],
    agentEnvironments: [],
    problem:
        'Prettier or an equivalent deterministic formatter is configured, yet the project’s intended automated integration workflow only detects violations, omits formatter execution, or writes formatting changes only after a PR has merged into the shared branch. If changes are repeatedly integrated without an effective pre-merge normalization path, formatting debt accumulates and later broad formatter runs rewrite unrelated files or require extra commits on develop/main. The missing capability is a safe automatic formatter fix-and-update of the proposed change before merge, not merely a format-check job or a conventional demand for developers to run a command manually.',
    consequences:
        'Formatting-only failures repeatedly interrupt reviews, force agents or developers to manually repair simple mechanical differences, and can motivate huge repository-wide formatting commits that bury useful diffs and create unnecessary post-merge history. Late formatter runs can collide with concurrent work and inflate blame/churn while providing no functional change.',
    detection:
        'Inspect the active formatter configuration, version pinning, PR workflows, permissions, branch protection and merge path. Confirm whether a trusted CI/app path formats affected files, attaches deterministic fixes to the open PR branch before merge, and revalidates the resulting head; distinguish a check-only job and a post-merge formatter job. Trace observed CI failures, unformatted merged files, recurring format-only commits or significant backfill churn to show a practical inefficiency. Check whether an alternative pre-merge automation already keeps changed files formatted. Do not report just because a particular YAML action name or git-auto-commit action is absent. Do not confuse this with CI-009 (local/CI validation parity), CI-019 (acceptance of known failing gates), or TL-004 (reinvented tooling); cite the missing pre-merge remediation contract.',
    recommendations:
        'Provide a deterministic, idempotent PR-stage formatting path. On trusted writable same-repository branches, run the pinned formatter on the intended changed-file scope, commit only real formatting diffs back to the PR head using a clearly identified automation actor, and ensure the updated commit receives the required checks before merge. Avoid running a whole-repository reformat unless explicitly planned as a separate migration. For fork PRs or read-only tokens, use a narrowly scoped trusted formatting app/bot, a patch artifact or a safe reviewable follow-up mechanism without executing untrusted PR code with a privileged token. Prevent commit loops, retain least-privilege write permissions, and account for GitHub Actions GITHUB_TOKEN-generated pushes not necessarily triggering fresh workflows. Do not defer formatting to an extra post-merge commit as the ordinary integration strategy.',
    exceptions:
        'A reliable editor/pre-commit/PR-bot workflow that already guarantees formatted changes before merge may satisfy the practical requirement without an additional CI push. Read-only contributions, protected branches, or organizational policy may prohibit CI from updating PR branches; in that case a safe fix-patch or externally authorized bot is an acceptable alternative. A deliberately strict formatting check with human-owned corrections is not inherently a defect absent observed repeated friction or formatting churn. Avoid granting write access to untrusted pull_request_target code just to enable autofix.',
    supportingPublications: [
        'prettier-docs-run-on-ci',
        'github-actions-triggering-workflows',
        'github-actions-secure-pull-request-target',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
