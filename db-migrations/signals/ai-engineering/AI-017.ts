import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'streaming-response-bypasses-a-mandatory-pre-release-guardrail',
    name: 'Streaming Response Bypasses a Mandatory Pre-Release Guardrail',
    summary:
        "A response-streaming path sends chunks to consumers before an output check that the application's own policy requires before disclosure.",
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['model-integration', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The streaming and output-policy components are connected in the wrong order: a transport callback, SSE writer or token-forwarding middleware emits model content before the mandatory release decision is available. A later block, rollback or stream cancellation cannot revoke bytes already sent. This is a **pipeline enforcement-boundary design**, not a report that a particular model produced prohibited text.`,
    consequences: `Restricted or sensitive content may already have reached a client, downstream consumer or log; stream cancellation cannot undo prior disclosure.`,
    detection: `- Locate the policy requirement, output validator, streaming transport and callbacks. Trace which branch can write each chunk before the check resolves; inspect flags such as \`stream_first\`, buffering boundaries, and failure handling. An async validation task running concurrently with network writes is not itself a release gate.
- If the requirement covers contextual content spanning chunks, inspect whether the gate sees sufficient context rather than only isolated tokens.
- Confirm an enforceable pre-release requirement and a reachable bypass in configuration or code. Use a benign synthetic denied marker in a test only to verify that path; an observed unsafe answer alone is not the code signal.`,
    remediation: `- Put the required decision before the transport side effect; buffer a chunk or full response as needed for the specified check, and fail closed **only** for controls defined as mandatory before disclosure.
- Align SDK streaming options, middleware ordering and client rendering with this release contract. Test delay, refusal and check failures without presuming all output streams must be buffered.`,
    exceptions: `- An explicitly **post-release** moderation or monitoring policy may intentionally use stream-first behavior and accept that content cannot be recalled.
- Some applications do not impose a pre-release safety gate. Streaming is not a defect in itself, and an existing compliant upstream gate can satisfy the requirement.`,
    supportingPublications: [
        'agent05-docs-streaming-output-rail-streaming-a9cln9',
        'agent05-docs-resources-runtime-security-faq-jsu5tl',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-nvidia'] as const satisfies readonly SignalSetSlug[];
export default signal;
