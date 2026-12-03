import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "stripe-blog-online-migrations",
    "type": "article",
    "title": "Online migrations at scale",
    "url": "https://stripe.com/blog/online-migrations"
} satisfies PublicationSeed;
export default publication;
