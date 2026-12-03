import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-022.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-atspotify-4-background-coding-agents-dataset-migrations-honk-part-4',
    type: 'article',
    title: 'Background Coding Agents: Supercharging Downstream Consumer Dataset Migrations (Honk, Part 4)',
    url: 'https://engineering.atspotify.com/2026/4/background-coding-agents-dataset-migrations-honk-part-4',
} satisfies PublicationSeed;

export default publication;
