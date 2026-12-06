import type { MetadataRoute } from 'next';
import { getSiteOrigin, type SiteEnvironment } from './siteOrigin';

/** Use Next.js-generated robots.txt, without ever advertising an invented domain. */
export function buildRobots(env: SiteEnvironment = process.env): MetadataRoute.Robots {
    const origin = getSiteOrigin(env);
    if (!origin) {
        // In previews or unconfigured production, avoid indexing incorrect URLs.
        return { rules: { userAgent: '*', disallow: '/' } };
    }
    return {
        rules: { userAgent: '*', allow: '/', disallow: '/api/mcp' },
        sitemap: new URL('/sitemap.xml', origin).toString(),
    };
}

/** Sitemap includes real public pages and only public slugs from live opt-in public APIs. */
export function buildSitemap(
    origin: URL,
    slugs: readonly string[] = [],
    publicReporterIds: readonly string[] = [],
    bookSlugs: readonly string[] = [],
    signalSetIds: readonly string[] = [],
    includeDonate = false,
): MetadataRoute.Sitemap {
    const pages: MetadataRoute.Sitemap = [
        { url: new URL('/', origin).toString(), changeFrequency: 'monthly', priority: 1 },
        { url: new URL('/use-cases', origin).toString(), changeFrequency: 'monthly', priority: 0.8 },
        { url: new URL('/qa', origin).toString(), changeFrequency: 'monthly', priority: 0.6 },
        { url: new URL('/about', origin).toString(), changeFrequency: 'monthly', priority: 0.6 },
        { url: new URL('/build-for-good', origin).toString(), changeFrequency: 'monthly', priority: 0.6 },
        ...(includeDonate
            ? [{ url: new URL('/donate', origin).toString(), changeFrequency: 'monthly' as const, priority: 0.4 }]
            : []),
        { url: new URL('/signals', origin).toString(), changeFrequency: 'weekly', priority: 0.9 },
        { url: new URL('/sets', origin).toString(), changeFrequency: 'weekly', priority: 0.8 },
        { url: new URL('/library', origin).toString(), changeFrequency: 'weekly', priority: 0.8 },
        { url: new URL('/hall-of-fame', origin).toString(), changeFrequency: 'weekly', priority: 0.7 },
    ];

    return [
        ...pages,
        ...[...new Set(publicReporterIds)].sort().map((id) => ({
            url: new URL(`/hall-of-fame/${encodeURIComponent(id)}`, origin).toString(),
            changeFrequency: 'weekly' as const,
            priority: 0.6,
        })),
        ...[...new Set(bookSlugs)].sort().map((slug) => ({
            url: new URL(`/library/${encodeURIComponent(slug)}`, origin).toString(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        })),
        ...[...new Set(signalSetIds)].sort().map((id) => ({
            url: new URL(`/sets/${encodeURIComponent(id)}`, origin).toString(),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        })),
        ...[...new Set(slugs)].sort().map((slug) => ({
            url: new URL(`/signals/${encodeURIComponent(slug)}`, origin).toString(),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
        })),
    ];
}
