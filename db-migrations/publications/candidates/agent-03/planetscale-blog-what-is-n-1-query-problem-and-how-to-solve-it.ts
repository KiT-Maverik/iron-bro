import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate bibliography row; verify metadata and canonicalize before import. */
const publication = {
    "slug": "planetscale-blog-what-is-n-1-query-problem-and-how-to-solve-it",
    "type": "article",
    "title": "What is the N+1 Query Problem and How to Solve it?",
    "url": "https://planetscale.com/blog/what-is-n-1-query-problem-and-how-to-solve-it"
} satisfies PublicationSeed;
export default publication;
