import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-030.md; authored source stays frozen. */
const signal = {
    slug: 'policy-preview-does-not-match-live-authorization-evaluation',
    name: 'Policy Preview Does Not Match Live Authorization Evaluation',
    summary:
        'A security-policy preview uses different rules, inputs or evaluator semantics from the live enforcement path, giving unsafe rollout predictions.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A preview or experiment endpoint evaluates a proposed firewall or authorization rule set using code, snapshots or default parameters that do not match the live policy engine. The preview reports that traffic would be allowed or denied differently from how the deployed policy actually behaves.',
    consequences:
        '- Policy rollouts unexpectedly deny legitimate traffic or admit forbidden requests.\n- Operators trust apparent safety evidence that was produced by a non-equivalent evaluation path.',
    detection:
        '- Confirm the product offers a predictive policy preview, not merely schema validation. Compare evaluator version, rule precedence, input attributes and treatment of missing context against production.\n- Replay a controlled set of requests through preview and live enforcement under identical policy versions and contextual inputs; identify unexplained decision mismatches and account for documented traffic sampling.\n- Report divergence only where the preview contract promises decision equivalence and no known test/live data difference explains it.',
    remediation:
        '- Share decision logic or use a verified equivalent evaluator, version policy snapshots and publish any limitations of sampled or simulated traffic.\n- Add differential regression tests using representative edge cases before promoting a previewed policy.',
    exceptions:
        '- Explicitly approximate simulations may trade precision for speed if confidence limits and non-covered decisions are clearly communicated.',
    supportingPublications: ['google-aip-236'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
