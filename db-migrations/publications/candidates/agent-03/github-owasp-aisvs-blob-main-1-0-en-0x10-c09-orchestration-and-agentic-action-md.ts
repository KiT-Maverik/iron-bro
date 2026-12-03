import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "github-owasp-aisvs-blob-main-1-0-en-0x10-c09-orchestration-and-agentic-action-md",
    "type": "article",
    "title": "OWASP AISVS 1.0 — C9 Orchestration and Agentic Action",
    "url": "https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C09-Orchestration-and-Agentic-Action.md"
} satisfies PublicationSeed;
export default publication;
