import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-007.md. Database identities are server-owned. */
const signal = {
    slug: 'security-excessive-automation-trust',
    name: 'Excessive Automation Trust',
    summary: 'Unreviewed agent results trigger high-impact publication, merge, or deployment operations.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['ci-cd', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A high-impact merge, publication, deployment, infrastructure or security decision is executed because an AI agent asserted success or compliance, without an independently verifiable policy gate appropriate to the action's risk.",
    consequences:
        '- Fabricated or mistaken evidence can authorize an irreversible or high-blast-radius operation.\n- A transient model or tool error can be amplified into an automated release or access decision.',
    detection:
        '- Trace how agent claims reach protected actions, who can authorize them, and which deterministic or externally attested evidence the gate actually checks (approvals, test execution, artifact identity and current policy).\n- Verify that required suites were executed rather than skipped, that approval identities and branch/revision match the proposed action, and that stale evidence is rejected.\n- Test missing, conflicting and unverifiable evidence: does the workflow stop, request review or act anyway? Flag only a proven authorization/verification gap for a consequential action; low-risk policy-bounded automation can be legitimate.',
    remediation:
        '- Make the final action conditional on independently checked preconditions and scoped permissions, such as current signed approvals, required test runs and deployment provenance; treat LLM summaries as explanations, not authority.\n- Fail closed or escalate to an authorized human when evidence cannot be verified; log decisions and allow safe rollback where practical.\n- Use least privilege and targeted gate tests, rather than demanding human approval for every trivial reversible action.',
    exceptions:
        '- Fully automated high-impact actions can be appropriate when objective policy gates, access limits, reliable evidence and rollback/risk controls are proportionate.\n- Low-risk reversible changes may use lighter review requirements; human confirmation is not itself a substitute for evidence.',
    supportingPublications: ['salesforce-ai-agent-production-change-reviews'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-salesforce'] as const satisfies readonly SignalSetSlug[];
export default signal;
