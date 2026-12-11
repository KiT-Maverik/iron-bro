import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getSignal, getSignalSet, PublicApiError } from '@iron-bro/api';
import type { PublicApiOptions } from '@iron-bro/api';

/** The server reads only public visitor endpoints, without auth or database coupling. */
export const CATALOG_REVALIDATE_SECONDS = 300;

/** Cache public backend HTTP responses for five minutes; no cookies or tokens are forwarded. */
const cachedFetch: typeof fetch = (input, init) =>
    fetch(input, { ...init, next: { revalidate: CATALOG_REVALIDATE_SECONDS } });

export const serverCatalogOptions: PublicApiOptions = { fetcher: cachedFetch };

// List pages contain live totals. Avoid Next.js stale-while-revalidate serving
// a cached, older API response without totalCount on the first page load.
const uncachedCatalogFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: 'no-store' });

export const serverCatalogListOptions: PublicApiOptions = { fetcher: uncachedCatalogFetch };

async function required<T>(operation: () => Promise<T>): Promise<T> {
    try {
        return await operation();
    } catch (error) {
        if (error instanceof PublicApiError && error.status === 404) notFound();
        throw error;
    }
}

/** React request memoization shares the loaded entity between metadata and page rendering. */
// Unlike editorial signals, community sets can switch to private without notice.
// Never cache Signal Set metadata or membership across requests.
export const loadSet = cache((id: string) => required(() => getSignalSet({ id }, serverCatalogListOptions)));
export const loadSignal = cache((id: string) => required(() => getSignal({ id }, serverCatalogOptions)));
