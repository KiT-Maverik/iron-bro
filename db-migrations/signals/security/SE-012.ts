import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-012.md. Database identities are server-owned. */
const signal = {
    slug: 'security-uncontrolled-unknown-input-properties',
    name: 'Uncontrolled Unknown Input Properties',
    summary: 'Unrecognized input fields cross trust boundaries without an intentional accept, strip, or reject policy.',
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
        'An external request contains fields outside the documented input contract, but the parser or mapper accepts, silently drops, or forwards them without an intentional policy. The resulting behavior may conceal misspelled client parameters, undermine PUT round-trip semantics, or let unreviewed extension data flow to downstream components. Unknown fields alone are not proof of an authorization vulnerability.',
    consequences:
        '- Clients may believe an unrecognized field was saved or applied when it was silently discarded; misspelled options can go unnoticed until a production workflow fails.\n- Unexpected properties forwarded through generic maps or extensions may reach later components that interpret them differently from the boundary validator.\n- Silently tolerated names can conflict with future official fields, making a later contract extension unexpectedly change existing client behavior.',
    detection:
        '- Identify the effective input schema and parser configuration for each relevant public POST, PUT, PATCH, query or message boundary, including nested objects and extension dictionaries. Check whether the server rejects, strips, stores or forwards fields not declared in its contract.\n- In a controlled request, add a misspelled known field and a distinct unknown field. Compare status/error details, the validated object passed to business logic, persisted state and subsequent readback. For full-replacement PUT, also check whether silently omitted fields violate the documented replacement/round-trip behavior.\n- Determine whether clients are promised strict validation, tolerant omission or explicitly extensible input. Report only a concrete contract mismatch, misleading acknowledgement or uncontrolled downstream interpretation; a conscious strip or allow policy is not itself a defect.\n- If the field changes a protected role, owner or privilege, use SE-011 for the actual unauthorized assignment rather than reporting the same issue twice. SE-002 applies where missing validation of a known untrusted value is the root problem.',
    remediation:
        '- Define the unknown-field policy at the trust boundary: reject with actionable validation errors when unexpected input signals likely client mistakes; explicitly strip fields only when omission is part of the public contract; or accept a constrained, typed extension map when it is a supported feature.\n- Apply the policy consistently to nested inputs and all write methods, taking full-replacement PUT semantics into account. Keep authorization for protected known fields independent of unknown-field filtering.\n- Add negative contract tests for misspelled keys, nested extras and legitimate extension fields, and verify persisted/readback behavior before tightening an existing public API so clients are not broken unexpectedly.',
    exceptions:
        '- Deliberately extensible metadata or vendor-extension dictionaries can accept additional keys when shape, size, downstream interpretation and access controls are bounded.\n- An API may intentionally ignore unknown inputs for compatibility when this behavior is documented and does not falsely acknowledge a required effect; do not impose a vendor guideline as a universal rule.',
    supportingPublications: ['zalando-restful-api-event-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
