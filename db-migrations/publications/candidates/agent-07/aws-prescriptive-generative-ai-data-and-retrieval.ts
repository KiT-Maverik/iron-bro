import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'aws-prescriptive-generative-ai-data-and-retrieval',
    type: 'article',
    title: 'Data and retrieval: Security reference architecture for generative AI',
    url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture-generative-ai/data-and-retrieval.html',
    publisher: 'AWS Prescriptive Guidance',
} satisfies PublicationSeed;
export default publication;
