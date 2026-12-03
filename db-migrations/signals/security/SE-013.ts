import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-013.md; no stored identity authored. */
const signal = {
    slug: 'security-domain-entity-exposure',
    name: 'Domain Entity Exposure',
    summary: 'A public response reveals entity attributes that the caller is not authorized or intended to read.',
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
        "An internal persistence model is serialized into a public response without enforcing the endpoint's intended output-field and authorization contract. The issue is the exposure of a sensitive or internal-only property, not the use of an ORM entity or direct serialization by itself.",
    consequences:
        "- Credentials, personal data, internal authorization state or other restricted attributes can be disclosed to callers through normal GET/list responses and nested relations.\n- Adding an internal column to a persistence entity may inadvertently expand the public API's readable surface without a corresponding security review.",
    detection:
        "- Establish the public read contract and field-level permissions for the caller, then compare the _actual_ serialized response across get, list, nested, admin and error paths with that contract. Inspect default serializers, relation expansion, schema filters and runtime transformations, not just returned ORM object types.\n- Trace input-only secrets such as private keys or webhook tokens from creation into subsequent responses; confirm they are never echoed to unauthorized readers. A public presence/status indicator can be safe when it does not reveal the secret value.\n- Test an unauthorized caller against representative sensitive fields. Only report fields whose disclosure violates a real confidentiality or output contract; a public ID or intentionally public entity is not an issue merely because it came from a database model.\n- Distinguish over-broad _read_ exposure here from SE-011's unauthorized property write and SE-014's unauthorized access to the entire object.",
    remediation:
        '- Enforce an explicit output projection or serialization policy at the public boundary, preserving only fields authorized for the relevant caller. Use safe DTOs, serializers or field-level authorization as fits the architecture; do not mandate a new mapping layer for an already safe response.\n- Mark secrets and private input-only fields as non-readable where supported, avoid propagating them into nested public responses, and expose only safe presence/status indicators when needed.\n- Add response-contract tests for new sensitive entity attributes, nested relations and low-privilege callers; verify legitimate clients retain the fields they need.',
    exceptions:
        '- Direct entity serialization is valid when its effective response model is intentionally public, stable and excludes all non-public attributes.\n- Internal administrative APIs may expose additional properties under an explicitly authorized and audited access contract.',
    supportingPublications: [
        'secure-by-design',
        'source-owasp-api-security-top-10-2023',
        'google-aip-147-sensitive-fields',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'source-owasp-api-security-top-10-2023',
    'company-google',
] as const satisfies readonly SignalSetSlug[];
export default signal;
