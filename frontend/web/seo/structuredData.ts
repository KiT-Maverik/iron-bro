import { getSiteOrigin } from './siteOrigin';

/** JSON-LD is plain public metadata, not executable application state. */
export function homeStructuredData() {
    const origin = getSiteOrigin();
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
                sameAs: ['https://github.com/KiT-Maverik/iron-bro'],
            },
            {
                '@type': 'WebSite',
                '@id': `${url}#website`,
                name: 'Iron Bro Signals',
                url,
                description: 'Context-aware engineering review signals for AI-generated code.',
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
