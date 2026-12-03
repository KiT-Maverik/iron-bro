import type { MetadataRoute } from 'next';
import { buildRobots } from '../seo/metadataFiles';

// Robots policy and sitemap URL use the verified public site origin.
export default function robots(): MetadataRoute.Robots {
    return buildRobots();
}
