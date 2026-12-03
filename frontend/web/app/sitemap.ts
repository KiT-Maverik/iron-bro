import type { MetadataRoute } from 'next';

import { buildSitemap } from '../seo/metadataFiles';
import { getSiteOrigin } from '../seo/siteOrigin';
import { loadPublishedSignalIds } from '../seo/publishedSignals';
import { loadPublicReporterIds } from '../seo/publishedReporters';

// Regenerate periodically so newly published database records become discoverable.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const origin = getSiteOrigin();
    if (!origin) return [];

    // Catalog lives on an independent Express backend, not this Next.js origin.
    const backend = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
    if (!backend) return buildSitemap(origin);

    const fetchWithTimeout: typeof fetch = (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(5000) });
    // One unavailable public endpoint should not hide the other resource's URLs.
    const [signals, reporters] = await Promise.allSettled([
        loadPublishedSignalIds(backend, fetchWithTimeout),
        loadPublicReporterIds(backend, fetchWithTimeout),
    ]);
    if (signals.status === 'rejected') {
        console.warn('Iron Bro sitemap: public signal API unavailable', signals.reason);
    }
    if (reporters.status === 'rejected') {
        console.warn('Iron Bro sitemap: Hall of Fame API unavailable', reporters.reason);
    }
    const ids = signals.status === 'fulfilled' ? signals.value : [];
    const publicReporterIds = reporters.status === 'fulfilled' ? reporters.value : [];
    if (ids.length + publicReporterIds.length > 49995) {
        console.warn(
            'Iron Bro sitemap exceeds 50,000 entries; split into multiple sitemaps before indexing all records',
        );
        return buildSitemap(origin);
    }
    return buildSitemap(origin, ids, publicReporterIds);
}
