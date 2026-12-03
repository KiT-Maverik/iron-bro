import { listSignals } from '@iron-bro/api/visitor';
import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';

const PAGE_LIMIT = 50;

/**
 * Walk the existing public Express catalog (not Markdown drafts or MSW fixtures).
 * Each signal has one category; retain stable-ID deduplication as a defensive measure.
 */
export async function loadPublishedSignalIds(apiOrigin: string, fetcher: typeof fetch = fetch): Promise<string[]> {
    const ids = new Set<string>();
    const categories = ListSignals_Input_Schema.shape.category.unwrap().options;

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
                for (const signal of response.signals) ids.add(signal.id);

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

    return [...ids].sort();
}
