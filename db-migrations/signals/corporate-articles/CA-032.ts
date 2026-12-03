import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-032.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-cross-platform-behavioral-divergence',
    name: 'Cross-Platform Behavioral Divergence',
    summary:
        'Platform-specific implementations of the same intended feature expose inconsistent state, actions or user outcomes without a supported product requirement.',
    source: 'ai',
    category: 'CRS',
    areas: ['mobile', 'frontend', 'tests'],
    problem:
        'An application ships parallel iOS, Android or other platform-specific implementations of a shared user journey. An AI-generated change updates one platform or reimplements its behavior differently from the other, despite a common documented experience contract. Both versions can compile and satisfy local unit tests while differing on loading states, errors, navigation, data mutations or action availability.',
    consequences:
        '- Customers receive inconsistent behavior for the same product feature across platforms.\n- Subsequent changes require duplicated bug fixes, and a divergence on one platform can remain undetected by single-platform CI.\n- Similar-looking screen layouts can conceal differences in state transitions and accessibility behavior.',
    detection:
        "- Identify a feature deliberately shared across supported platforms and the product's behavior contract, including allowed native-specific differences.\n- Run comparable scenarios on every supported target: initial/loading/empty/error states, validation, navigation, action effects and accessibility-critical outcomes. Capture normalized behavior, not pixel or language equality.\n- Trace a material mismatch through platform-specific source and current rollout flags; determine whether it is authorized by platform policy or an explicit migration period.\n- Report only an unsupported difference in intended behavior; CA-007 concerns missing target verification, not evidence of a divergence.",
    remediation:
        '- Establish explicit shared acceptance scenarios or a verified live reference, and check equivalent states and actions on all supported targets.\n- Use paired PR changes, contract tests or CI divergence checks for behavior intentionally shared across platforms; make differences explicit and reviewed.\n- Keep platform-specific UI semantics where required, but validate that those differences do not silently change common product behavior.',
    exceptions:
        '- Native platform guidelines, accessibility, OS capabilities, legal restrictions and staged rollouts can justify deliberate behavioral differences.\n- A platform may legitimately lag during a documented migration when scope, owners and customer impact are explicit.',
    supportingPublications: ['article-shopify-shopify-app-rebuild'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-shopify'] as const satisfies readonly SignalSetSlug[];
export default signal;
