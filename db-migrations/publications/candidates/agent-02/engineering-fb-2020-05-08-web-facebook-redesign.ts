import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent-local candidate: article title/URL from source, final verification required. */
const publication = {
    "slug": "engineering-fb-2020-05-08-web-facebook-redesign",
    "type": "article",
    "title": "Meta Engineering — Tech stack rebuild for a new Facebook.com",
    "url": "https://engineering.fb.com/2020/05/08/web/facebook-redesign/"
} satisfies PublicationSeed;
export default publication;
