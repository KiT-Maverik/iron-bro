import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/RI-TL-005.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-release-execution-depends-on-unique-manual-coordination',
    name: 'Release Execution Depends on Unique Manual Coordination',
    summary:
        'Routine deployments require many nonrepeatable operator steps and coordinated handoffs without a tested automated deployment procedure.',
    source: 'ai',
    category: 'RLB',
    areas: ['tooling', 'ci-cd'],
    problem:
        'Each release is treated as a custom event with manually selected hosts, copied artifacts, ad hoc ordering and verbal coordination. Its high variance and manual burden make routine releases risky, costly and difficult to reproduce or roll back, even though the deployment actions are mechanically repeatable.',
    consequences:
        '- Small changes require long change windows and can introduce preventable human error or extended downtime.\n- Infrequent releases grow larger, increase uncertainty and discourage the normal feedback loop needed to improve the system.',
    detection:
        '- Trace actual build-to-production deployment steps, scripts, orchestrator workflows, runbooks and required human handoffs. Identify repeated deterministic actions that are performed manually, and quantify mistakes, recovery delays or inconsistent sequencing.\n- Check whether a controlled deployment pipeline with approvals already exists; approval gates for high-risk changes are not the defect.\n- Distinguish RI-TL-004 (admin operations are GUI-only): this signal concerns **release choreography and reproducible orchestration** across components, regardless of whether a CLI exists.\n\n**Repository-visible evidence gate:** Identify the actual release commands, manually repeated copy/selection steps, deployment runbook or PR workflow that requires independently coordinated deterministic actions. Specify one repeatable release variant and show where the same prerequisite is re-entered or manually checked, with a concrete failure/recovery risk. If release practice exists only in unshared conversations or external operations systems that the reviewer cannot inspect, classify the concern as **not assessable from repository evidence**; do not infer that automation is missing merely because no deployment YAML appears in one checkout. A human approval decision is distinct from repeatable release mechanics.',
    remediation:
        "- Codify deterministic artifact promotion, environment validation, deployment sequencing, health gates and automated verification into a repeatable pipeline with explicit approval where warranted.\n- Practice rollback/recovery and keep each release's changes, parameters and results traceable. Automate safe mechanics, not unsupervised high-impact authorizations.",
    exceptions:
        '- Rare one-off migrations, emergency repairs and regulated releases may require manual review or bespoke steps. The issue is avoidable repeated operational fragility, not the presence of human decisions.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
