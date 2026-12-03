import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-003.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-insufficient-dependency-trust-assessment',
    name: 'Insufficient Dependency Trust Assessment',
    summary:
        'Dependencies are adopted without proportionate assessment of provenance, maintainers, behavior and supply-chain trust.',
    source: 'human',
    category: SignalCategoryCode.SEC,
    areas: ['dependencies', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An agent or project adopts dependencies without evaluating their origin, ownership, intended functionality, behavior and maintenance signals in proportion to their access and importance.',
    consequences:
        '- Unnecessary supply-chain exposure and maintenance risks may enter the project without deliberate review.',
    detection:
        'Inspect relevant direct dependencies and risk-relevant transitive dependencies for package identity, provenance, maintainer and repository information, releases, documentation, executable installation or build hooks where applicable, license and credible security signals. Sparse metadata, unclear ownership or lack of reputation may warrant investigation but do not establish maliciousness. Verify available evidence and disclose gaps; popularity, downloads and ratings alone are not reliable trust guarantees.\n\n**Dependency stewardship check (Software Engineering at Google, Chapter 21):** before adopting a consequential external library, inspect maintained release activity, executed tests when available, published compatibility commitments, transitive dependencies and how upgrades would be owned. The source presents questions to ask, not a mandatory package popularity threshold or proof that less popular libraries are unsafe. Confirm a material unassessed supply-chain or maintenance risk rather than treating the absence of one named checklist as a defect.',
    remediation:
        'Evaluate necessity and supply-chain risks before adoption. Prefer dependencies with credible evidence appropriate to the risk, or document why a less-established dependency is acceptable. Consider native or existing alternatives where suitable.',
    exceptions:
        'New, niche, private or internally maintained packages may legitimately lack public popularity or registry ratings. Trust may be established through other evidence.',
    supportingPublications: ['software-engineering-at-google', 'aws-security-balancing-speed-and-safety-2026'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'company-amazon-aws',
] as const satisfies readonly SignalSetSlug[];
export default signal;
