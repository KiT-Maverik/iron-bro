import type { MetadataRoute } from "next";

import { buildSitemap } from "../seo/metadataFiles";
import { getSiteOrigin } from "../seo/siteOrigin";
import { loadPublishedSignalIds } from "../seo/publishedSignals";

// Regenerate periodically so newly published database records become discoverable.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  if (!origin) return [];

  // Catalog lives on an independent Express backend, not this Next.js origin.
  const backend = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!backend) return buildSitemap(origin);

  try {
    const fetchWithTimeout: typeof fetch = (input, init) =>
      fetch(input, { ...init, signal: AbortSignal.timeout(5000) });
    const ids = await loadPublishedSignalIds(backend, fetchWithTimeout);
    if (ids.length > 49997) {
      console.warn("Iron Bro sitemap exceeds 50,000 entries; split into multiple sitemaps before indexing all signals");
      return buildSitemap(origin);
    }
    return buildSitemap(origin, ids);
  } catch (error) {
    console.warn("Iron Bro sitemap: public signal API unavailable; including static pages only", error);
    return buildSitemap(origin);
  }
}
