import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-028.md; no database-generated identities. */
const signal = {
    slug: 'resource-state-transition-bypasses-domain-preconditions',
    name: 'Resource State Transition Bypasses Domain Preconditions',
    summary:
        'A generic update or loosely guarded command lets callers place a resource into a lifecycle state that its domain does not permit.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A handler copies a client-supplied state field onto a persisted resource, or accepts a transition command without checking current state, authorization, and required side effects. For example, a draft can be marked published without completing required validation.',
    consequences:
        "- Invalid lifecycle paths skip invariants, notifications, billing or audit obligations.\n- Downstream consumers rely on states that do not match the resource's actual readiness.",
    detection:
        "**Domain operation vs generic state setter (Secure by Design, Chapter 13):** An API such as `setCustomerActivated(id, true)` can bypass the real preconditions of a signed agreement and confirmed payment. Check whether the service owns and enforces those prerequisites, or leaves them to callers. Purpose-specific commands (`addLegalAgreement`, `addConfirmedPayment`) are one remedy, but a generic update can be equally safe when authoritative domain validation prevents forbidden states. Report only the actual bypass.\n\n**Domain state graph (Secure by Design, Chapter 7):** Trace any state-specific command through the entity's actual transition rules: whether it is legal before/after payment, fulfillment or other irreversible phase changes. Look for switch/if branches distributed across methods that disagree on permissible transitions or allow a generic field setter to bypass the graph. A large state machine or use of a state object is not a defect by itself; confirm a reachable forbidden transition or missing consequential side effect. A relay into a new entity can simplify truly irreversible phases, but is only one architectural option.\n\n- **Command/event acceptance boundary (Kleppmann, Ch. 11):** For event-sourced resources, verify that a command cannot be written as a _final committed fact_ before the authoritative state-transition preconditions have been checked. If validation is asynchronous, model an explicit tentative/pending event and only emit the final accepted transition after validation. Do not demand synchronous validation when the domain explicitly supports tentative operations.\n\n- Enumerate documented allowed state transitions and invariants, not merely enum values. Trace generic create/update handlers and state-changing commands through persistence.\n- Try an explicitly prohibited transition and an allowed transition with a failed precondition; determine whether the handler rejects or atomically enforces the required side effects.\n- Distinguish API-009's out-of-mask field change and SE-011's unauthorized property write: this finding requires a proven domain lifecycle invariant violation.",
    remediation:
        '- Centralize state transitions in domain-level operations guarded by preconditions, role checks and appropriate transactional side effects.\n- Expose transition commands or constrained updates consistent with the API contract; test forbidden edges and retries.',
    exceptions:
        '- Resources with freely editable status labels or deliberately unrestricted draft states may not have enforced state machines.',
    supportingPublications: ['secure-by-design', 'designing-data-intensive-applications', 'google-aip-216'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-google',
    'designing-data-intensive-applications',
    'secure-by-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
