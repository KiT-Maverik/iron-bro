import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "spotify-coding-agent-feedback-loops",
    type: 'article',
    title: "Background Coding Agents: Predictable Results Through Strong Feedback Loops (Honk, Part 3)",
    url: "https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3",
    year: 2025,
} satisfies PublicationSeed;

export default publication;
