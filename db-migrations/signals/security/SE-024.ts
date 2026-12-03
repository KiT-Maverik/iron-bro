import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-024.md; no stored identity authored. */
const signal = {
    slug: 'security-account-enumeration-through-authentication-response-discrepancies',
    name: 'Account Enumeration Through Authentication Response Discrepancies',
    summary:
        'Authentication and recovery flows reveal whether an account exists through distinguishable failed-request behavior.',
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
        'A login, password-reset, account-recovery or registration endpoint produces distinguishable observable outcomes for a non-existent account versus an existing account with incorrect credentials. Differences may be in response text, status/error code, headers, redirect, response size, or repeatable processing-time behavior.',
    consequences:
        '- Unauthenticated observers can enumerate real usernames or email addresses, reducing the search space for targeted password spraying, credential stuffing or social engineering.\n- A generic visible error message may create false confidence if machine-readable responses or processing-time distributions still differ.',
    detection:
        "- Using controlled test identities, compare (1) unknown identifier with arbitrary wrong password and (2) known identifier with wrong password through the same public authentication path; include disabled/locked account cases if protected by the non-disclosure policy.\n- Compare status codes, error identifiers, JSON payload, headers, redirect destinations, message length and consistent timing differences over repeated measurements under similar conditions. Investigate early-return or conditional password-hash work, while accounting for normal timing noise and network jitter.\n- Exercise password recovery, account creation and related identity lookup endpoints independently; a safe login response does not imply safe recovery. Check gateway behavior and external identity providers, not just UI strings.\n- Report only when externally observable differences reveal account existence contrary to the product's identity privacy requirements; avoid treating a single noisy latency sample or a deliberate public directory/registration policy as proof.",
    remediation:
        '- Return appropriately generic, consistent externally observable failure semantics where account existence must remain private; do not reveal whether username, password, or account status caused rejection.\n- Avoid existence-dependent fast paths that produce reliably distinguishable timing; use equivalent credential-verification work or established identity-provider protections, with bounded resource cost.\n- Retain detailed reasons only in protected audit logs; add comparative negative tests and reasonable enumeration/abuse controls as defense in depth.',
    exceptions:
        '- Public usernames or deliberate, documented account-discovery functionality can make existence information non-secret; evaluate the actual threat model and product contract.\n- Authorized administrators and verified owners may receive more specific diagnostics through an appropriate protected channel.\n- A correct login necessarily differs from a failed login; the signal concerns differences _between unsuccessful unauthenticated attempts_ that expose identity existence, not that success and failure have different outcomes.',
    supportingPublications: [
        'owasp-authentication-cheat-sheet',
        'owasp-forgot-password-cheat-sheet',
        'mitre-cwe-204-observable-response-discrepancy',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
