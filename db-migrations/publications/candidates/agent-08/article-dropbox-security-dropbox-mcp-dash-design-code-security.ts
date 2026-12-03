import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'article-dropbox-security-dropbox-mcp-dash-design-code-security',
    type: 'article',
    title: 'How Dropbox uses MCP and Dash to close the design-to-code security gap',
    url: 'https://dropbox.tech/security/dropbox-mcp-dash-design-code-security',
} satisfies PublicationSeed;

export default publication;
