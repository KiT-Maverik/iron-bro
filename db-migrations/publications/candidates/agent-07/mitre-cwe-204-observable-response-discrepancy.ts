import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate source citation; subject to integration-stage URL/metadata verification. */
const publication = {
    slug: "mitre-cwe-204-observable-response-discrepancy",
    type: 'article',
    title: "CWE-204: Observable Response Discrepancy",
    url: "https://cwe.mitre.org/data/definitions/204.html",
    publisher: "MITRE",
} satisfies PublicationSeed;
export default publication;
