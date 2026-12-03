import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-021.md; no stored identity authored. */
const signal = {
    slug: 'security-authentication-token-accepted-without-required-trust-validation',
    name: 'Authentication Token Accepted Without Required Trust Validation',
    summary:
        'A backend treats a bearer token as authenticated without verifying the cryptographic and contextual properties required by its issuer contract.',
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
        'A handler decodes token payloads or accepts tokens with missing/wrong signature, issuer, audience, expiry or revocation requirements without a verified trusted authenticator.',
    consequences:
        '- Attackers can forge or replay credentials or reuse tokens issued for another service.\n- Privileged routes may accept identities not vouched for by the intended authority.',
    detection:
        '1. Locate the API authentication middleware and trace how it parses bearer tokens, selects signing keys and makes the authorization identity available to handlers.\n2. Compare the effective verification against the actual issuer contract: accepted algorithms and cryptographic signature, approved issuer and audience, expiration/not-before, trusted key origin and rotation, tenant binding and any necessary revocation/replay controls. An access token merely decodable as JSON is not proof of authenticity.\n3. Run safe negative tests with a modified signature, expired token, wrong audience/issuer, wrong tenant and untrusted key identifier. Confirm these are rejected by the effective server-side verifier, including any gateway checks upstream of application code.\n4. Distinguish opaque-token introspection or gateway-validated sessions from locally validated JWTs; do not require JWT-specific code if trust is verified by an equivalent authoritative boundary.',
    remediation:
        '- Use a maintained verifier for the exact token type, trusted key source and allowed algorithms; enforce issuer, audience, expiry and any applicable session/revocation constraints.\n- Propagate verified principal and claims only from the trusted authentication boundary.',
    exceptions:
        '- Opaque reference tokens, mTLS identity and delegated gateway authentication can establish trust without verifying a JWT in every handler.',
    supportingPublications: ['source-owasp-api-security-top-10-2023'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['source-owasp-api-security-top-10-2023'] as const satisfies readonly SignalSetSlug[];
export default signal;
