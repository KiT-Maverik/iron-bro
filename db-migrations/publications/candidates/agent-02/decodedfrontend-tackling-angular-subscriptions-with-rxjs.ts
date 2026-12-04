import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 2 (PR #85).
 * Referenced by: signals/frontend/angular/FE-NG-006.md
 * Citation metadata comes from the referenced Markdown; verify against the original
 * publication before promotion into the canonical registry.
 */
const publication = {
    slug: 'decodedfrontend-tackling-angular-subscriptions-with-rxjs',
    type: 'article',
    title: 'Decoded Frontend — Tackling Angular Subscriptions with RxJS (Michał Grzegorczyk)',
    url: 'https://decodedfrontend.io/tackling-angular-subscriptions-with-rxjs/',
} satisfies PublicationSeed;

export default publication;
