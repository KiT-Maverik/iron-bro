import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-011.md. Database identities are server-owned. */
const signal = {
    slug: 'security-mass-assignment-vulnerability',
    name: 'Mass Assignment Vulnerability',
    summary: "Request-bound fields can change protected entity attributes without the caller's authorization.",
    source: 'human',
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
        'Untrusted request properties can overwrite protected domain fields during automatic binding, object merging, mapping or persistence without an explicit writable-field contract and appropriate authorization.',
    consequences:
        '- A low-privilege caller may change ownership, role, tenant, approval or other protected state by supplying a field that the server never intended them to control.\n- The unauthorized change can persist even when normal UI controls hide the field; successful schema parsing does not prove the caller is authorized to write it.',
    detection:
        "- Start from the endpoint's authorized writable-field contract for the actual principal and operation. Trace request parsing, automatic model binding, object spread/merge, nested relation updates, ORM changes and eventual persistence, including any field-level checks in shared middleware.\n- Using an authorized test environment and a low-privilege test identity, add a protected attribute (for example `role`, `ownerId` or tenant association) to an otherwise legitimate request. Confirm whether the field is accepted, reaches the write set and produces an unauthorized durable change. Check both create and update and nested objects where relevant.\n- Distinguish merely accepting an extra property from actually applying a protected write; an explicit DTO, authorization layer or database rule may safely reject or ignore it. SE-012 separately covers unintentional unknown-field policy, whereas SE-014 checks object access and SE-019 function access.",
    remediation:
        '- Define purpose-specific write contracts and map only attributes that the caller may modify, with property-level authorization where permissions vary by role or resource. Derive owner, tenant and privileged state from trusted authorization context or a separately authorized workflow.\n- Apply checks to nested and bulk updates, and enforce critical state invariants at an authoritative boundary. Add regression tests that attempt to overpost protected fields as a lower-privilege identity, checking persisted results as well as HTTP errors.\n- Avoid a sweeping refactor of safe generic mapping infrastructure: fix the path that actually permits unauthorized changes and preserve explicitly supported extensibility.',
    exceptions:
        '- Flexible document and metadata APIs can legitimately accept caller-defined keys if protected attributes and namespace boundaries are constrained.\n- Automatic binding, destructuring and object spread are not vulnerabilities by themselves. A privileged operation may intentionally update the same attribute when appropriate authorization is proven.',
    supportingPublications: [
        'owasp-mass-assignment-cheat-sheet',
        'source-owasp-api-security-top-10-2023',
        'security-analysis-llm-generated-web-api-backends',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['source-owasp-api-security-top-10-2023'] as const satisfies readonly SignalSetSlug[];
export default signal;
