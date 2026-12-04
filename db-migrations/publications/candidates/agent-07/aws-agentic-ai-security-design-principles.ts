import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: 'aws-agentic-ai-security-design-principles',
    type: 'article',
    title: 'Security design principles',
    url: 'https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/security-design-principles.html',
    publisher: 'AWS Well-Architected',
} satisfies PublicationSeed;
export default publication;
