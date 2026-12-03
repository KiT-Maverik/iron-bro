import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'microsoft-foundry-agent-service-transparency-note',
    type: 'article',
    title: 'Transparency Note for Foundry Agent Service',
    url: 'https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/agents/transparency-note',
    publisher: 'Microsoft',
} satisfies PublicationSeed;
export default publication;
