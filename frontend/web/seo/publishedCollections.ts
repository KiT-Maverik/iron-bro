import { listBooks, listSignalSets } from '@iron-bro/api/visitor';

/** Discover only published public records, never repository drafts or MSW examples. */
export async function loadPublishedBookSlugs(apiOrigin: string, fetcher: typeof fetch = fetch): Promise<string[]> {
    const response = await listBooks({ baseUrl: apiOrigin, fetcher });
    return [...new Set(response.books.map((book) => book.slug))].sort();
}

export async function loadPublishedSetIds(apiOrigin: string, fetcher: typeof fetch = fetch): Promise<string[]> {
    const response = await listSignalSets({ baseUrl: apiOrigin, fetcher });
    return [...new Set(response.sets.map((set) => set.id))].sort();
}
