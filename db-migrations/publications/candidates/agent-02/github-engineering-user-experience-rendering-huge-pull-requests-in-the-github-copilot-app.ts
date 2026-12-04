import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/performance/FE-PF-005.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'github-engineering-user-experience-rendering-huge-pull-requests-in-the-github-copilot-app',
    type: 'article',
    title: 'Alberto Gimeno — Rendering huge pull requests in the GitHub Copilot app',
    url: 'https://github.blog/engineering/user-experience/rendering-huge-pull-requests-in-the-github-copilot-app/',
} satisfies PublicationSeed;

export default publication;
