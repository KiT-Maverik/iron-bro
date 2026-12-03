import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';
import { curatedBookPublicationSeeds } from './curated-books.js';
import { curatedStandardPublicationSeeds } from './curated-standards.js';

/** Canonical editorial bibliography; PostgreSQL always allocates UUIDs. */
export const publicationSeeds = [
    ...curatedBookPublicationSeeds,
    ...curatedStandardPublicationSeeds,
] as const satisfies readonly PublicationSeed[];

/** Stable, compile-time-known slugs for published signal citation metadata. */
export type PublicationSlug = (typeof publicationSeeds)[number]['slug'];

export const publicationSlugs: readonly PublicationSlug[] = publicationSeeds.map((seed) => seed.slug);
export const isPublicationSlug = (value: string): value is PublicationSlug =>
    (publicationSlugs as readonly string[]).includes(value);

/** Editorial code never supplies a publication UUID. */
export const unresolvedPublicationIds: Readonly<Record<PublicationSlug, null>> = Object.freeze(
    Object.fromEntries(publicationSlugs.map((slug) => [slug, null])),
) as Record<PublicationSlug, null>;
