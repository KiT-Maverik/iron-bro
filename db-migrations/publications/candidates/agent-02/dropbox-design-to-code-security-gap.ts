import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/documentation/DO-003.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'dropbox-design-to-code-security-gap',
    type: 'article',
    title: 'How Dropbox uses MCP and Dash to close the design-to-code security gap',
    url: 'https://dropbox.tech/security/dropbox-mcp-dash-design-code-security',
    year: 2026,
    publisher: 'Dropbox',
    authors: ['Mark Breitenbach', 'Ishan Mishra'],
} satisfies PublicationSeed;

export default publication;
/** Additional Agent 8 citation source(s) for the same publication:
 * signals/corporate-articles/CA-029.md
 */
