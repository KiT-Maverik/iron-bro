/** The real public site origin must be configured; never invent a production domain. */
export type SiteEnvironment = Partial<
    Pick<NodeJS.ProcessEnv, 'SITE_URL' | 'VERCEL_PROJECT_PRODUCTION_URL' | 'VERCEL_ENV' | 'NODE_ENV'>
>;

export function getSiteOrigin(env: SiteEnvironment = process.env): URL | null {
    // Preview deployments must not advertise themselves as canonical/indexable.
    if (env.VERCEL_ENV === 'preview') return null;

    const configured = env.SITE_URL?.trim() || env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (!configured) {
        return env.NODE_ENV === 'production' ? null : new URL('http://localhost:3000');
    }

    try {
        const value = /^[a-z]+:\/\//i.test(configured) ? configured : `https://${configured}`;
        const url = new URL(value);
        if (
            !['https:', 'http:'].includes(url.protocol) ||
            (env.NODE_ENV === 'production' && url.protocol !== 'https:') ||
            url.username ||
            url.password ||
            url.search ||
            url.hash ||
            url.pathname !== '/'
        ) {
            return null;
        }
        return url;
    } catch {
        return null;
    }
}
