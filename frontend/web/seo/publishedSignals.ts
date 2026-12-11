import { listSignals } from '@iron-bro/api/visitor';
import { PAGINATION_PAGE_SIZES } from '@iron-bro/contracts/api';
import { signalConstraints } from '@iron-bro/db/safe';

const PAGE_LIMIT = Math.max(...PAGINATION_PAGE_SIZES);

/**
 * Walk the existing public Express catalog (not Markdown drafts or MSW fixtures).
 * Each signal has one category; deduplicate by its canonical public slug.
 */
export async function loadPublishedSignalSlugs(apiOrigin: string, fetcher: typeof fetch = fetch): Promise<string[]> {
    const slugs = new Set<string>();
    const categories = signalConstraints.category.enum;

    await Promise.all(
        categories.map(async (category) => {
            let cursor: string | undefined;
            const seenCursors = new Set<string>();

            // A defensive bound prevents a broken or cyclic API from hanging sitemap generation.
            for (let page = 0; page < 1000; page++) {
                const response = await listSignals(
                    { category, limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) },
                    { baseUrl: apiOrigin, fetcher },
                );
                for (const signal of response.signals) slugs.add(signal.slug);

                if (!response.nextCursor) return;
                if (seenCursors.has(response.nextCursor) || response.signals.length === 0) {
                    throw new Error('Signal catalog returned a non-advancing pagination cursor');
                }
                seenCursors.add(response.nextCursor);
                cursor = response.nextCursor;
            }
            throw new Error('Signal category exceeded sitemap pagination safety bound');
        }),
    );

    return [...slugs].sort();
}
