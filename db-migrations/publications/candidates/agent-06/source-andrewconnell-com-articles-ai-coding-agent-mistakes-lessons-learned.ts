import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate from source bibliography; requires independent verification. */
const publication = {
    slug: 'source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned',
    type: 'article',
    title: 'Andrew Connell — What broke: AI coding agent mistakes and the lessons I learned',
    url: 'https://www.andrewconnell.com/articles/ai-coding-agent-mistakes-lessons-learned/',
} satisfies PublicationSeed;
export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-002.md
 * signals/corporate-articles/CA-003.md
 * signals/corporate-articles/CA-004.md
 * signals/corporate-articles/CA-005.md
 * signals/corporate-articles/CA-006.md
 */
