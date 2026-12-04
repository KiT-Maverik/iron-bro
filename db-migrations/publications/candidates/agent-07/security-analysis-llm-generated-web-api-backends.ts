import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'security-analysis-llm-generated-web-api-backends',
    type: 'article',
    title: 'Security Analysis of LLM-Generated Web API Backends',
    url: 'https://www.utupub.fi/items/f37655c9-68dd-4875-b1c4-eea3ce308734/full',
    publisher: 'UTUPub',
    authors: ['Khan', 'Rauti', 'Mäkilä'],
} satisfies PublicationSeed;
export default publication;
