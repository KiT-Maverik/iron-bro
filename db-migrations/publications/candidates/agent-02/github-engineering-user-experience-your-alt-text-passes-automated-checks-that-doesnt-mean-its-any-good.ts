import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "github-engineering-user-experience-your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good",
    "type": "article",
    "title": "Taarik Ashenafi and Keenan Zhou — Your alt text passes automated checks. That doesn't mean it's any good.",
    "url": "https://github.blog/engineering/user-experience/your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good/"
} satisfies PublicationSeed;
export default publication;
