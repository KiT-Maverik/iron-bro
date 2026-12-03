import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Agent 4 supporting-publication candidate transferred from PR #95.
 * Referenced source(s): signals/testing/TE-018.md.
 * Verify source metadata before promotion to the canonical bibliography.
 */
const publication = {
    slug: 'spotify-coding-agent-feedback-loops',
    type: 'article',
    title: 'Background Coding Agents: Predictable Results Through Strong Feedback Loops (Honk, Part 3)',
    url: 'https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3',
    year: 2025,
} satisfies PublicationSeed;

export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-025.md
 */
