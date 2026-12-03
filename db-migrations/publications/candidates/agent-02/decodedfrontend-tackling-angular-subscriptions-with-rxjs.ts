import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Article/page title from assigned source; verify edition, attribution and URL at integration. */
const publication = {
    "slug": "decodedfrontend-tackling-angular-subscriptions-with-rxjs",
    "type": "article",
    "title": "Decoded Frontend — Tackling Angular Subscriptions with RxJS (Michał Grzegorczyk)",
    "url": "https://decodedfrontend.io/tackling-angular-subscriptions-with-rxjs/"
} satisfies PublicationSeed;
export default publication;
