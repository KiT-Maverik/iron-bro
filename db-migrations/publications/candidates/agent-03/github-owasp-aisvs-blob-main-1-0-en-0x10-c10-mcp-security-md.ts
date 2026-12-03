import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "github-owasp-aisvs-blob-main-1-0-en-0x10-c10-mcp-security-md",
    "type": "article",
    "title": "OWASP AISVS 1.0 — C10 MCP Security",
    "url": "https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C10-MCP-Security.md"
} satisfies PublicationSeed;
export default publication;
