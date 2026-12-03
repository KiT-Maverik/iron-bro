import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/github/GH-008.md; original contribution kept in adjacent notes. */
const signal = {
    slug: 'github-missing-repository-governance-contract',
    name: 'Missing Repository Governance Contract',
    summary: 'Agents lack discoverable rules for issues, PRs, branches, labels, and templates.',
    source: 'human',
    category: 'EFC',
    areas: ['repository', 'documentation'],
    description: 'PR labels, branches, checks, and workflow rules exist but are not discoverable to contributors or agents.',
    problem: 'Branch, PR, issue template, label, and naming policies are inaccessible to the agent.',
    consequences: '- Work items use incorrect conventions or fail project gates.',
    detection: 'Start from a fresh contributor or coding-agent context with access only to the repository. Locate CONTRIBUTING/AGENTS/README guidance, issue and PR templates, CI workflows, branch protection and required check definitions. Attempt to identify the expected target branch, allowed naming, labels, review approvals and ready/merge conditions for a normal change. Confirm which specific rule is enforceable but undiscoverable or contradictory; distinguish from GH-005/006 where the underlying conventions themselves do not exist.',
    remediation: 'Publish a concise canonical contributor/agent entrypoint linking the authoritative branching, naming, issue/PR template and quality-gate policies. Keep rules colocated with the workflow or automatically referenced by templates, and reconcile documentation with actual branch protections and CI. Test the path with a new contributor; do not duplicate entire policies across many stale files.',
    exceptions: 'Minimal projects may only need a few conventions.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
