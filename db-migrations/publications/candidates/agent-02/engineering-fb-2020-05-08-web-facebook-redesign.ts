import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/performance/FE-PF-002.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'engineering-fb-2020-05-08-web-facebook-redesign',
    type: 'article',
    title: 'Meta Engineering — Tech stack rebuild for a new Facebook.com',
    url: 'https://engineering.fb.com/2020/05/08/web/facebook-redesign/',
} satisfies PublicationSeed;

export default publication;
