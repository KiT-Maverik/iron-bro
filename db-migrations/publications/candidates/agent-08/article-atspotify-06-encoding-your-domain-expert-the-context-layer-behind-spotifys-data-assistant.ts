import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-026.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-atspotify-06-encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant',
    type: 'article',
    title: 'Encoding Your Domain Expert: The Context Layer Behind Spotify\'s Data Assistant',
    url: 'https://engineering.atspotify.com/2026/06/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant',
} satisfies PublicationSeed;

export default publication;
