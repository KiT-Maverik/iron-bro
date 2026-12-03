import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'nvidia-nemo-guardrail-types',
    type: 'article',
    title: 'Rail types: NeMo Guardrails',
    url: 'https://docs.nvidia.com/nemo/guardrails/latest/about-nemo-guardrails-library/rail-types',
    publisher: 'NVIDIA',
} satisfies PublicationSeed;
export default publication;
