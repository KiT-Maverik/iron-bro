import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

type PublicationIdentity = Pick<PublicationSeed, 'slug' | 'type' | 'title' | 'url' | 'year' | 'authors'>;

export type PublicationCollision = {
    firstSlug: string;
    secondSlug: string;
    reason: 'normalized-url' | 'same-title-and-origin' | 'same-title-and-author' | 'same-isbn';
};

const trackingParameter = /^(?:utm_.*|fbclid|gclid|mc_cid|mc_eid)$/i;

/** Preserve version-defining query parameters such as the YouTube video ID or GitHub branch. */
export const normalizePublicationUrl = (source: string): string => {
    const url = new URL(source);
    url.hash = '';
    if (url.protocol === 'http:') url.protocol = 'https:';
    url.hostname = url.hostname.replace(/^www\./i, '');
    url.pathname = url.pathname.replace(/\/+$/, '') || '/';

    const parameters = [...url.searchParams.entries()]
        .filter(([name]) => !trackingParameter.test(name))
        .sort(([leftName, leftValue], [rightName, rightValue]) =>
            leftName.localeCompare(rightName) || leftValue.localeCompare(rightValue),
        );
    url.search = '';
    for (const [name, value] of parameters) url.searchParams.append(name, value);
    return url.origin + url.pathname + url.search;
};

export const normalizePublicationTitle = (title: string): string =>
    title
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
        .replace(/\s+/g, ' ');

const publicationOrigin = (publication: PublicationIdentity): string | null =>
    publication.url ? new URL(normalizePublicationUrl(publication.url)).origin : null;

const publicationIsbn = (publication: PublicationIdentity): string | null => {
    if (publication.type !== 'book' || !publication.url) return null;
    for (const match of new URL(publication.url).pathname.matchAll(/(?:978|979)[\d-]{10,18}/g)) {
        const digits = match[0].replace(/\D/g, '');
        if (digits.length === 13) return digits;
    }
    return null;
};

const sameAuthor = (left: PublicationIdentity, right: PublicationIdentity): boolean => {
    const names = new Set((left.authors ?? []).map(normalizePublicationTitle));
    return (right.authors ?? []).some((author) => names.has(normalizePublicationTitle(author)));
};

/** Deterministic high-confidence collisions; fuzzy-title matches require editorial review. */
export const findPublicationIdentityCollisions = (
    sources: readonly PublicationIdentity[],
): PublicationCollision[] => {
    const byUrl = new Map<string, PublicationIdentity>();
    const byTitle = new Map<string, PublicationIdentity[]>();
    const byIsbn = new Map<string, PublicationIdentity>();
    const collisions: PublicationCollision[] = [];
    const emitted = new Set<string>();

    const add = (
        left: PublicationIdentity,
        right: PublicationIdentity,
        reason: PublicationCollision['reason'],
    ) => {
        const key = [left.slug, right.slug].sort().join('|');
        if (emitted.has(key)) return;
        emitted.add(key);
        collisions.push({ firstSlug: left.slug, secondSlug: right.slug, reason });
    };

    for (const source of sources) {
        if (source.url) {
            const url = normalizePublicationUrl(source.url);
            const previous = byUrl.get(url);
            if (previous) add(previous, source, 'normalized-url');
            else byUrl.set(url, source);
        }

        if (source.type === 'book') {
            const isbn = publicationIsbn(source);
            if (isbn) {
                const previous = byIsbn.get(isbn);
                if (previous) add(previous, source, 'same-isbn');
                else byIsbn.set(isbn, source);
            }
        }

        const titleKey = source.type + ':' + normalizePublicationTitle(source.title);
        const previousTitles = byTitle.get(titleKey) ?? [];
        for (const previous of previousTitles) {
            if (previous.year != null && source.year != null && previous.year !== source.year) continue;
            const origin = publicationOrigin(source);
            if (origin && origin === publicationOrigin(previous)) add(previous, source, 'same-title-and-origin');
            else if (sameAuthor(previous, source)) add(previous, source, 'same-title-and-author');
        }
        previousTitles.push(source);
        byTitle.set(titleKey, previousTitles);
    }
    return collisions;
};
