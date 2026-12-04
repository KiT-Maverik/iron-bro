import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-013.md; frozen source remains intact. */
const signal = {
    slug: 'asynchronous-operation-acknowledgement-mistaken-for-completion',
    name: 'Asynchronous Operation Acknowledgement Mistaken for Completion',
    summary: 'An API presents queued work as completed without providing reliable final-result semantics.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A long-running mutation returns a response implying completed success while the change is still queued, running or capable of failing. The client cannot determine final completion or error through the documented operation contract.',
    consequences:
        '- Clients trigger dependent operations before state is ready and observe inconsistent resources.\n- Background failures remain hidden, creating false success for business-critical operations.',
    detection:
        "**Bank-giro lifecycle (Secure by Design, Chapter 11):** The external event named `Payment` means registration, while `Confirm` means funds have transferred and `Bounce` may represent failed settlement. This illustrates the importance of distinguishing acceptance from completion, **but it does not by itself prove the bank's API has a defective acknowledgement contract**: in the book, the consumer also misinterprets a documented partner lifecycle. Use this signal only if the producer's published API or machine-consumed response **itself** promises final success while work is still pending or leaves supported clients without a required terminal result. If the provider's contract is accurate but two domains map the event to different meanings, prefer SBD-AR-001 (and consider SE-022 for a separately deficient trust boundary), not this signal.\n\n- Trace the endpoint's response semantics from the request handler through queueing, worker completion and durable state transitions.\n- Force a delayed failure after the initial response; confirm whether clients can observe terminal success or failure, including an operation ID/status resource or callback where specified.\n- Check whether an acknowledged/accepted response explicitly communicates asynchronous processing; a `202 Accepted` with a usable operation tracker is not inherently defective.",
    remediation:
        '- Separate accepted/in-progress from completed/failed states, and provide a reliable operation status/notification contract with terminal error details.\n- Document polling or callback semantics, ensure operation tracking survives process restart and handle retention or expiry deliberately.',
    exceptions:
        '- Fire-and-forget telemetry or deliberately best-effort work may have an explicit receipt-only API; do not require final-result polling for nonessential events.',
    supportingPublications: ['secure-by-design', 'google-aip-151'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
