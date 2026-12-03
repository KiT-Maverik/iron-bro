import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "source-api-security-owasp-org-editions-2023-en-0xa9-improper-inventory-management",
    "type": "article",
    "title": "OWASP API9:2023 Improper Inventory Management",
    "url": "https://api-security.owasp.org/editions/2023/en/0xa9-improper-inventory-management/"
} satisfies PublicationSeed;
export default publication;
