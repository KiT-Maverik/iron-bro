import type { Metadata } from 'next';
import { homePageContent } from '../content/home.content';
import { getSiteOrigin } from '../seo/siteOrigin';
import { QueryProvider } from './_components/QueryProvider';
import { ReverseCaptcha } from './_components/ReverseCaptcha';
import './globals.css';

const siteOrigin = getSiteOrigin();

export const metadata: Metadata = {
    title: homePageContent.seo.title,
    description: homePageContent.seo.description,
    ...(siteOrigin ? { metadataBase: siteOrigin } : {}),
    robots: { index: Boolean(siteOrigin), follow: Boolean(siteOrigin) },
    openGraph: {
        title: homePageContent.seo.openGraph.title,
        description: homePageContent.seo.openGraph.description,
        type: 'website',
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
                <QueryProvider>
                    {children}
                    <ReverseCaptcha />
                </QueryProvider>
            </body>
        </html>
    );
}
