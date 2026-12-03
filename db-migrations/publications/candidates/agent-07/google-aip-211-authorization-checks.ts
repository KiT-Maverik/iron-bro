import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate source citation; subject to integration-stage URL/metadata verification. */
const publication = {
    slug: "google-aip-211-authorization-checks",
    type: 'article',
    title: "AIP-211: Authorization checks",
    url: "https://google.aip.dev/211",
    publisher: "Google",
} satisfies PublicationSeed;
export default publication;
