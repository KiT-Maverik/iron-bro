import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial bibliography proposal; integrator verifies before canonical import. */
const publication = {
    "slug": "learn-microsoft-en-us-security-zero-trust-sfi-secure-agentic-systems",
    "type": "article",
    "title": "Microsoft — Secure autonomous agentic AI systems",
    "url": "https://learn.microsoft.com/en-us/security/zero-trust/sfi/secure-agentic-systems"
} satisfies PublicationSeed;
export default publication;
