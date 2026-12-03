import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-002.md. Database identities are server-owned. */
const signal = {
    slug: 'security-unvalidated-trust-boundary-inputs',
    name: 'Unvalidated Trust Boundary Inputs',
    summary: 'Untrusted input crosses a security boundary without required validation.',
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
        "Untrusted external input crosses a domain or API boundary without the checks required by that boundary's data contract. A syntax-valid payload can remain semantically invalid (for example, a negative purchase quantity), while expensive parsing before size/resource controls can expose the service to avoidable work.",
    consequences:
        '- Out-of-range or semantically invalid values can bypass business invariants, producing invalid orders, state changes or financial calculations even when syntactic parsing succeeds.\n- Oversized, deeply nested or adversarial structured inputs can consume disproportionate CPU, memory or downstream capacity when resource restrictions are absent.\n- Unchecked external data can reach injection-sensitive sinks or privileged decisions. Input validation alone does not replace context-specific output encoding, query binding, authorization or parser hardening.',
    detection:
        "**Repair-before-validation caveat (Secure by Design, Chapter 9):** Trace input cleansing, decoding, trimming and normalization before domain validation. Confirm whether lossy transformations erase meaningful distinctions, turn an invalid string into another active representation, or change the operation's accepted semantics without an explicit contract. In particular, stripping disallowed characters is not an XSS defense: encoded payloads can survive and later be decoded in a rendering context. Legitimate standardized canonicalization is acceptable when it is explicit, tested, and paired with correct downstream encoding.\n\nTreat cookies and other long-lived browser-supplied state as untrusted **even if a previous server version created them**. Inspect whether prices, discounts, permissions or other authoritative business decisions are derived from user-modifiable serialized values without independent server validation or an authenticated integrity check. Do not confuse ordinary safe client-side preference storage with server-side authority.\nTrace data from both user-controlled and third-party API responses into authentication, persistence, rendering and command sinks. Establish the real contract and check origin/authenticity where applicable, input size and cost budgets, allowed lexical content/encoding, syntax and domain semantics. This is an analytical sequence rather than a universal five-pass parser: cheap checks should normally precede costly interpretation, but streaming parsers or existing framework guards may combine stages safely. Verify the exact boundary where type, range, origin and allowed operation checks occur; include malformed or compromised-upstream test cases. Do not treat trusted routing or merely receiving a JSON payload as proof of missing validation.",
    remediation:
        'Validate untrusted inputs at the actual trust boundary with appropriate schemas, domain invariants, resource budgets and safe errors. Apply authoritative business constraints again where a value may arrive via alternate integration routes. Do not use domain-specific input restrictions as a replacement for context-appropriate output encoding, query parameter binding, or parser hardening. For dynamic query values, input validation is supplementary to parameter binding, not a substitute. SQLA-022 covers the narrower SQL syntax injection mechanism; avoid duplicate reporting.',
    exceptions:
        '- Values constructed by an authoritative validator and kept behind an enforced trust boundary need not be checked again at every internal call.\n- An API may deliberately accept flexible free text or progressive drafts; validate only the constraints actually required by its contract and apply sink-specific encoding or escaping.\n- Equivalent guarantees from a framework, gateway, parser or verified type constructor can satisfy the boundary. The mere absence of a hand-written validator is not sufficient evidence.',
    supportingPublications: [
        'secure-by-design',
        'source-owasp-api-security-top-10-2023',
        'sql-antipatterns',
        'release-it-1e',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'source-owasp-api-security-top-10-2023',
    'sql-antipatterns',
    'release-it-1e',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
