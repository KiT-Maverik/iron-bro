import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate source citation; subject to integration-stage URL/metadata verification. */
const publication = {
    slug: 'microsoft-azure-foundry-rag',
    type: 'article',
    title: 'Retrieval-augmented generation',
    url: 'https://learn.microsoft.com/en-us/azure/foundry/concepts/retrieval-augmented-generation',
    publisher: 'Microsoft',
} satisfies PublicationSeed;
export default publication;
