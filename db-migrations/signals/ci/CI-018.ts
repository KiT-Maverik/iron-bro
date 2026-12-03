import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/ci/CI-018.md; independently assigned editorial identity. */
const signal = {
    slug: 'missing-on-demand-remote-validation',
    name: 'Missing On-Demand Remote Validation',
    summary: 'Cloud agents cannot trigger necessary manual or additional validation workflows.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: 'Cloud agents cannot invoke authorized manual CI validation needed for their current work.',
    problem: 'Cloud agents cannot initiate optional CI or materialization workflows needed to finish a task.',
    consequences: '- They cannot complete verification without an unnecessary human tool relay.',
    detection: 'Inspect on-demand CI/materialization triggers and permissions; verify that cloud agents have a safe authorized route to run checks necessary for their task.\n\nInspect CI trigger definitions, permission scopes and available manual/dispatch endpoints. Confirm an authorized developer cannot request the actual remote validation tier without manufacturing a code change or deploying to production; assess whether an existing UI or workflow_dispatch already fulfills the need.',
    remediation: 'Provide a safe, authorized invocation path such as workflow_dispatch or a controlled PR comment.\n\nExpose a permission-controlled workflow_dispatch, comment-driven or reusable manual validation entry point with explicit branch/ref and job selection. Verify approval controls, logs, audit trail and non-production side effects.',
    exceptions: 'No remote trigger is needed if all required checks run automatically.\n\nAn intentionally automated always-on validation pipeline, or a restricted security posture that forbids arbitrary remote execution, can make manual triggers unnecessary or unsafe.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
