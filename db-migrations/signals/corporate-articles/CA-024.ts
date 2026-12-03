import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-024.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-incorrect-intermediate-pipeline-field-reference',
    name: 'Incorrect Intermediate Pipeline Field Reference',
    summary:
        'A pipeline stage reads a temporary/intermediate field name belonging to another stage of the same data flow.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'types', 'tooling'],
    problem:
        'Multi-stage code generation or a data DAG renames a transient field between stages. A patch references a plausible name from the producer or another configuration mode where the consumer expects a different internal name. The code can compile while generation or runtime output becomes silently wrong.',
    consequences:
        '- Generated jobs can silently omit, misroute or misinterpret data.\n- Cross-stage inconsistencies may escape conventional source type checking.',
    detection:
        '- Trace the concrete field from its producing stage through each alias, rename, transformation and generated artifact to the stage that consumes it. Record mode- and version-specific schema expectations.\n- Resolve the changed reference against the actual intermediate representation of that stage; run a representative pipeline fixture and check downstream values, not only source type-check or successful code generation.\n- Confirm that an alias is invalid for its stage before raising a finding; legitimate explicit renames across boundaries are expected. For a single root cause with CA-004, report once and use this signal for the field-identity-specific diagnosis.',
    remediation:
        '- Use stage-specific schemas or mapping tables, validate generated outputs and test producer-to-consumer boundaries.\n- Expose non-obvious renaming rules close to configurations and ensure agents read the correct mode-specific contract.',
    exceptions:
        "- Distinct names across stages are legitimate when renames are intentional and consumers reference their own stage's contract.\n- This is narrower than a generic multiple-sources-of-truth or producer-consumer-format issue: the focus is exact field identity along the pipeline.",
    supportingPublications: [
        'article-fb-developer-tools-how-meta-used-ai-to-map-tribal-knowledge-in-large-scale-data-pipelines',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-meta'] as const satisfies readonly SignalSetSlug[];
export default signal;
