import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-handoff-output-bypasses-routing-or-authorization-validation',
    name: 'Agent Handoff Output Bypasses Routing or Authorization Validation',
    summary:
        'A receiving agent or tool accepts peer-generated routing, identity or action data as trusted control input without application-side validation.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['agent-workflows', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A coordinator interprets free-form output from a model or external peer agent as authority to select tools, recipients, destinations, roles or next-agent instructions. A handoff that crosses an identity or service boundary relies on the model's formatting or claimed role rather than a validated protocol and authorized principal.`,
    consequences: `- Malformed, forged or prompt-injected handoffs can route tasks to unintended capabilities or expose data across boundaries.
- Implicit handoff assumptions create fragile integrations when agents or providers change.`,
    detection: `- Find every handoff or A2A request that changes control flow, selects a tool or propagates credentials. Identify the producing principal and the exact receiving boundary.
- Check whether allowed routing values, payload schema, tenant ownership and task scope are validated in code, and whether the receiver reauthorizes sensitive operations.
- Exercise unexpected agent names, forged identities, invalid enum values and unauthorized target IDs. Report only when the receiver can be induced to use a disallowed path or data.

**OWASP-specific code check:** For inter-agent delegation, trace authenticated peer identity, freshness/replay handling, explicit allowed routes and receiver-side authorization. The suspect engineering decision is accepting a model/peer-generated route or delegation without a trusted receiving boundary, not an isolated peer message that happened to be incorrect.`,
    remediation: `- Represent control-plane handoffs as narrow typed payloads with allowlisted route/action values; validate at the receiver.
- Authenticate counterpart agents or services where relevant, propagate only necessary context and re-check permissions before external effects.
- Keep natural-language synthesis separate from the trusted routing policy.`,
    exceptions: `- Free-form peer messages can be appropriate for advisory-only analysis with no access escalation or effectful routing.
- A trusted in-process SDK may already enforce a suitable schema and authorization; inspect the real boundary before adding wrappers.`,
    supportingPublications: [
        'agent05-developers-agents-guardrails-approvals-1i38fu6',
        'agent05-learn-agents-transparency-note-118tpyb',
        'agent05-learn-guide-ai-agent-design-patterns-jdyu0e',
        'source-owasp-agentic-top-10-2026',
        'source-owasp-aisvs-1-0',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-openai',
    'company-microsoft',
    'source-owasp-agentic-top-10-2026',
    'source-owasp-aisvs-1-0',
] as const satisfies readonly SignalSetSlug[];
export default signal;
