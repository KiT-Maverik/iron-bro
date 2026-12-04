import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';
import { curatedBookPublicationSeeds } from './curated-books.js';
import { curatedStandardPublicationSeeds } from './curated-standards.js';
import { approvedPublicationSeeds } from './approved-candidates.js';

import { newPublicationSeeds } from './new-publications.js';

/** Canonical source bibliography; UUIDs are allocated by PostgreSQL. */
export const publicationSeeds = [
    ...curatedBookPublicationSeeds,
    ...curatedStandardPublicationSeeds,
    ...approvedPublicationSeeds,
    ...newPublicationSeeds,
] as const satisfies readonly PublicationSeed[];

export type PublicationSlug = (typeof publicationSeeds)[number]['slug'];
export const publicationSlugs: readonly PublicationSlug[] = publicationSeeds.map((seed) => seed.slug);
export const isPublicationSlug = (value: string): value is PublicationSlug =>
    (publicationSlugs as readonly string[]).includes(value);
export const unresolvedPublicationIds: Readonly<Record<PublicationSlug, null>> = Object.freeze(
    Object.fromEntries(publicationSlugs.map((slug) => [slug, null])),
) as Record<PublicationSlug, null>;
