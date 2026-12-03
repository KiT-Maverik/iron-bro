import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate source citation; subject to integration-stage URL/metadata verification. */
const publication = {
    slug: "google-aip-147-sensitive-fields",
    type: 'article',
    title: "AIP-147: Sensitive fields",
    url: "https://google.aip.dev/147",
    publisher: "Google",
} satisfies PublicationSeed;
export default publication;
