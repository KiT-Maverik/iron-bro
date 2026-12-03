import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'meta-prompt-guard-model-card',
    type: 'article',
    title: 'Prompt Guard Model Card',
    url: 'https://github.com/meta-llama/PurpleLlama/blob/main/Prompt-Guard/MODEL_CARD.md',
    publisher: 'Meta',
} satisfies PublicationSeed;
export default publication;
