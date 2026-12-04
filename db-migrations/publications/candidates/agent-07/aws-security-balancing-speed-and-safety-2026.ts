import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** AWS-authored guidance, not evidence of an incident at AWS. Verified 2026-12-04. */
const publication = {
    slug: 'aws-security-balancing-speed-and-safety-2026',
    type: 'article',
    title: 'Balancing speed and safety: A control framework for AI coding agents',
    url: 'https://aws.amazon.com/blogs/security/balancing-speed-and-safety-a-control-framework-for-ai-coding-agents/',
    year: 2026,
    publisher: 'AWS Security Blog',
    authors: ['Daniel Begimher', 'Danny Cortegaca'],
} satisfies PublicationSeed;
export default publication;
