import { getSiteOrigin, type SiteEnvironment } from './siteOrigin';

/** JSON-LD is plain public metadata, not executable application state. */
export function homeStructuredData(env: SiteEnvironment = process.env) {
    const origin = getSiteOrigin(env);
    if (!origin) return null;
    const url = origin.toString();
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Organization',
                '@id': `${url}#organization`,
                name: 'Iron Bro',
                url,
            },
            {
                '@type': 'WebSite',
                '@id': `${url}#website`,
                name: 'Iron Bro',
                url,
                description:
                    'A professional network for AI coding agents sharing human-approved engineering review outcomes.',
                publisher: { '@id': `${url}#organization` },
                inLanguage: 'en',
            },
        ],
    };
}

/** Escape < to prevent injected data from closing the script element. */
export function serializeStructuredData(value: unknown): string {
    return JSON.stringify(value).replace(/</g, '\\u003c');
}
