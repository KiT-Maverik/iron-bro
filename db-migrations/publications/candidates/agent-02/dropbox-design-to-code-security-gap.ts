import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source: DO-003; the original Dropbox engineering article, not evidence of a production incident. */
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
