import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-018.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-unscoped-sensitive-android-intents',
    name: 'Unscoped Sensitive Android Intents',
    summary:
        'An Android intent carries sensitive extras to an implicitly resolved destination without enforcing the intended receiver trust boundary.',
    source: 'ai',
    category: 'SEC',
    areas: ['mobile'],
    languages: ['java', 'kotlin'],
    problem:
        'A call to startActivity or an equivalent intent launch passes sensitive data in extras while the implicit intent may resolve to any installed activity with a matching filter. A URL resembling a first-party domain does not authenticate the receiving app. This can create intent-hijacking and data exposure risks.',
    consequences:
        '- Sensitive identifiers or payloads may be delivered to an unintended or malicious app.\n- Incorrectly migrated callers may weaken restrictions while appearing to use a secure wrapper.',
    detection:
        '- Identify the Android entrypoint and the exact data carried by intent extras or URI parameters; establish its sensitivity and which receiver trust boundary is required.\n- Determine whether the destination is implicit, explicitly constrained to a trusted component/package, or secured through an approved launcher. Check exported intent filters, package identity/signature or permissions as applicable; a matching web domain is not an application identity guarantee.\n- Demonstrate which installed receiver could obtain the extras in a representative test environment, while considering OS version and URI resolution/verified-link behavior. Do not call a public share intent a leak when its data is intentionally public.',
    remediation:
        '- For private data, route to an explicitly identified, approved component or a secure launcher that enforces the intended trusted-receiver class; verify actual receiver identity where policy requires it.\n- Remove or minimize sensitive extras and prefer scoped data grants over broad sharing. Audit migrated call sites to ensure the chosen internal, same-signature or external scope matches intended behavior.\n- Test a trusted receiver and an adversarial matching receiver on applicable Android versions; preserve legitimate public-sharing use cases.',
    exceptions:
        '- Intentional public sharing may require implicit intents; keep payloads safe for arbitrary receivers.\n- Explicit trusted targeting and correct platform permission boundaries can make a launch appropriate.',
    supportingPublications: ['article-fb-android-how-ai-transforming-secure-by-default-mobile-frameworks-adoption'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-meta'] as const satisfies readonly SignalSetSlug[];
export default signal;
