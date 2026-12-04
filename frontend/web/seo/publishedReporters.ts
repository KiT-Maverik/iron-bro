import { listReporters } from '@iron-bro/api/visitor';
import { PAGINATION_PAGE_SIZES } from '@iron-bro/contracts/api';

const PAGE_LIMIT = Math.max(...PAGINATION_PAGE_SIZES);

/** For sitemap only: read live public opt-in profiles, never account identities. */
export async function loadPublicReporterIds(apiOrigin: string, fetcher: typeof fetch = fetch): Promise<string[]> {
    const ids = new Set<string>();
    for (let page = 0; page < 200; page++) {
        const result = await listReporters(
            { limit: PAGE_LIMIT, offset: page * PAGE_LIMIT },
            { baseUrl: apiOrigin, fetcher },
        );
        for (const reporter of result.reporters) ids.add(reporter.id);
        if (!result.hasMore) return [...ids].sort();
        if (result.reporters.length === 0) throw new Error('Reporter API returned empty continuation page');
    }
    throw new Error('Reporter leaderboard exceeded sitemap pagination safety bound');
}
