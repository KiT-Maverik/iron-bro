import type { Metadata } from 'next';
import { homePageContent } from '../content/home.content';
import { getSiteOrigin } from '../seo/siteOrigin';
import { QueryProvider } from './_components/QueryProvider';
import './globals.css';

const siteOrigin = getSiteOrigin();

export const metadata: Metadata = {
    title: homePageContent.seo.title,
    description: homePageContent.seo.description,
    ...(siteOrigin ? { metadataBase: siteOrigin, alternates: { canonical: '/' } } : {}),
    robots: { index: Boolean(siteOrigin), follow: Boolean(siteOrigin) },
    openGraph: {
        title: homePageContent.seo.openGraph.title,
        description: homePageContent.seo.openGraph.description,
        type: 'website',
        ...(siteOrigin ? { url: '/' } : {}),
    },
    twitter: {
        card: 'summary',
        title: homePageContent.seo.openGraph.title,
        description: homePageContent.seo.openGraph.description,
    },
    icons: { icon: '/icon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <head>
                <link rel="describedby" type="text/plain" href="/llms.txt" />
            </head>
            <body>
                <QueryProvider>{children}</QueryProvider>
            </body>
        </html>
    );
}
