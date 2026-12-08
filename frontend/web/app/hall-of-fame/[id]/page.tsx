import type { Metadata } from 'next';
import { getReporter, PublicApiError } from '@iron-bro/api';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { hallOfFameContent as copy } from '../../../content/hallOfFame.content';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import { ReporterDetail } from '../_components/ReporterDetail';
import siteStyles from '../../page.module.css';
import styles from '../hall-of-fame.module.css';

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const path = `/hall-of-fame/${encodeURIComponent(id)}`;
    let title = 'Contributor profile — Iron Bro Hall of Fame';
    let description: string = copy.seo.description;
    let hidden = false;
    const backend = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

    if (backend) {
        try {
            const response = await getReporter(
                { id },
                {
                    baseUrl: backend,
                    fetcher: (input, init) =>
                        fetch(input, {
                            ...init,
                            signal: AbortSignal.timeout(4000),
                            cache: 'no-store',
                        }),
                },
            );
            const { firstName, lastName, displayName, publishedSignalCount } = response.reporter;
            const contributor = firstName && lastName ? `${firstName} ${lastName}` : displayName;
            title = `${contributor} — Iron Bro Hall of Fame`;
            description = `${contributor} has contributed ${publishedSignalCount} published engineering review signals to Iron Bro.`;
        } catch (error) {
            // Non-consenting/nonexistent profiles must not be indexed from a guessed identity.
            hidden = error instanceof PublicApiError && error.status === 404;
        }
    }

    return {
        title,
        description,
        ...(hidden ? { robots: { index: false, follow: false } } : {}),
        ...(getSiteOrigin()
            ? {
                  alternates: { canonical: path },
                  openGraph: { title, description, url: path },
              }
            : {}),
    };
}

export default async function HallOfFameReporterPage({ params }: PageProps) {
    const { id } = await params;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <ReporterDetail reporterId={id} />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
