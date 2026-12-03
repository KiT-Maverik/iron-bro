import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/accessibility/FE-AX-003.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'github-engineering-user-experience-your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good',
    type: 'article',
    title: 'Taarik Ashenafi and Keenan Zhou — Your alt text passes automated checks. That doesn\'t mean it\'s any good.',
    url: 'https://github.blog/engineering/user-experience/your-alt-text-passes-automated-checks-that-doesnt-mean-its-any-good/',
} satisfies PublicationSeed;

export default publication;
