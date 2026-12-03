import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "google-cloud-evaluate-agent-skills",
    type: 'article',
    title: "Evaluate agent skills before they bloat your context window",
    url: "https://cloud.google.com/blog/topics/developers-practitioners/evaluate-agent-skills-before-they-bloat-your-context-window",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
