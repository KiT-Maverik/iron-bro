import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    slug: 'google-cloud-evaluate-agent-skills-context-window',
    type: 'article',
    title: 'Five rules for evaluating agent skills before they bloat your context window',
    url: 'https://cloud.google.com/blog/topics/developers-practitioners/evaluate-agent-skills-before-they-bloat-your-context-window',
    publisher: 'Google Cloud',
    year: 2026,
    authors: ['Karl Weinmeister', 'Alan Blount'],
} satisfies PublicationSeed;
export default publication;
