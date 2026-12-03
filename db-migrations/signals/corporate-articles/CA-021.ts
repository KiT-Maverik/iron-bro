import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-021.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-unverified-public-api-removal',
    name: 'Unverified Public API Removal',
    summary:
        'A supported API is removed or incompatibly changed based on incomplete evidence about downstream consumers.',
    source: 'ai',
    category: 'ARC',
    areas: ['dependencies'],
    problem:
        'An agent deletes or changes a publicly consumed method, type, symbol or supported package entrypoint after a local code search reports no callers, while dependent repositories, shipped packages, reflective consumers or supported API commitments have not been considered. A local green build does not establish the absence of downstream impact.',
    consequences:
        '- Downstream consumers can fail after an apparently safe release.\n- Incomplete usage searches yield false confidence; migration planning happens too late.',
    detection:
        "- Verify the removed/changed symbol was part of a supported public contract, including semver, published artifact versions and any declared compatibility window.\n- Compare its before/after signatures and search known downstream consumers across repositories, deployed versions, plugins and reflective/configuration usage. Record search/index coverage and age; zero matches in one repository is not proof of zero consumers.\n- Estimate breaking impact and the project's approved release/migration strategy. Report a risk only when the change bypasses required compatibility assessment or actually violates a supported contract; an intentional major-version break can be valid.",
    remediation:
        '- Gather impacted consumer versions and references, document the compatibility/migration decision, and run targeted downstream builds where feasible.\n- Stage deprecation or coordinate migrations when evidence indicates real consumers; record known limits of the analysis.',
    exceptions:
        '- Breaking changes are legitimate in internal or explicitly versioned APIs when all affected consumers and policy requirements are handled.\n- A deliberately unsupported private symbol need not be retained solely for speculative compatibility.',
    supportingPublications: [
        'agent05-netflixtechblog-beyond-api-compatibility-building-a-tool-to-measure-the-blast-radius-of-library-changes-9-iuicpg',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-netflix'] as const satisfies readonly SignalSetSlug[];
export default signal;
