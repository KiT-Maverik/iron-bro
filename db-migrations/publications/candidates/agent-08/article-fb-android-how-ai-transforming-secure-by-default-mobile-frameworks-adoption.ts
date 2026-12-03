import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/corporate-articles/CA-018.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-fb-android-how-ai-transforming-secure-by-default-mobile-frameworks-adoption',
    type: 'article',
    title: 'How AI Is Transforming the Adoption of Secure-by-Default Mobile Frameworks',
    url: 'https://engineering.fb.com/2025/12/15/android/how-ai-transforming-secure-by-default-mobile-frameworks-adoption/',
} satisfies PublicationSeed;

export default publication;
