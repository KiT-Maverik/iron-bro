import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** New source proposed by agent 06; integrator must verify before canonical inclusion. */
const publication = {
    "slug": "google-aip-134",
    "type": "article",
    "title": "AIP-134: Standard methods: Update",
    "url": "https://google.aip.dev/134"
} satisfies PublicationSeed;
export default publication;
