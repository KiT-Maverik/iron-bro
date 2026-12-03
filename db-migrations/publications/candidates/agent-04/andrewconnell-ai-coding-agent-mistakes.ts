import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "andrewconnell-ai-coding-agent-mistakes",
    type: 'article',
    title: "AI coding agent mistakes: what broke and the lessons learned",
    url: "https://www.andrewconnell.com/articles/ai-coding-agent-mistakes-lessons-learned/",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
