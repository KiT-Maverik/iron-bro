import type { MetadataRoute } from 'next';

import { buildSitemap } from '../seo/metadataFiles';
import { getDonationUrl } from '../utils/donationUrl';
import { getSiteOrigin } from '../seo/siteOrigin';
import { loadPublishedSignalSlugs } from '../seo/publishedSignals';
import { loadPublicReporterIds } from '../seo/publishedReporters';
import { loadPublishedBookSlugs, loadPublishedSetIds } from '../seo/publishedCollections';

// Regenerate periodically so newly published database records become discoverable.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const origin = getSiteOrigin();
    if (!origin) return [];
    const includeDonate = Boolean(getDonationUrl());

    // Catalog lives on an independent Express backend, not this Next.js origin.
    const backend = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
    if (!backend) return buildSitemap(origin, [], [], [], [], includeDonate);

    const fetchWithTimeout: typeof fetch = (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(5000) });
    // One unavailable public endpoint should not hide the other resource's URLs.
    const [signals, reporters, books, sets] = await Promise.allSettled([
        loadPublishedSignalSlugs(backend, fetchWithTimeout),
        loadPublicReporterIds(backend, fetchWithTimeout),
        loadPublishedBookSlugs(backend, fetchWithTimeout),
        loadPublishedSetIds(backend, fetchWithTimeout),
    ]);
    if (signals.status === 'rejected') {
        console.warn('Iron Bro sitemap: public signal API unavailable', signals.reason);
    }
    if (reporters.status === 'rejected') {
        console.warn('Iron Bro sitemap: Hall of Fame API unavailable', reporters.reason);
    }
    if (books.status === 'rejected') console.warn('Iron Bro sitemap: public books API unavailable', books.reason);
    if (sets.status === 'rejected') console.warn('Iron Bro sitemap: public sets API unavailable', sets.reason);
    const slugs = signals.status === 'fulfilled' ? signals.value : [];
    const publicReporterIds = reporters.status === 'fulfilled' ? reporters.value : [];
    const bookSlugs = books.status === 'fulfilled' ? books.value : [];
    const setIds = sets.status === 'fulfilled' ? sets.value : [];
    if (slugs.length + publicReporterIds.length + bookSlugs.length + setIds.length > 49993) {
        console.warn(
            'Iron Bro sitemap exceeds 50,000 entries; split into multiple sitemaps before indexing all records',
        );
        return buildSitemap(origin, [], [], [], [], includeDonate);
    }
    return buildSitemap(origin, slugs, publicReporterIds, bookSlugs, setIds, includeDonate);
}
