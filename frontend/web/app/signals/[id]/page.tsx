import type { Metadata } from 'next';

import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { signalsPageContent } from '../../../content/signals.content';
import { getSiteOrigin } from '../../../seo/siteOrigin';
import { SignalDetail } from '../_components/SignalDetail';
import { validCategory, validArea } from '../_utils/categories';
import siteStyles from '../../page.module.css';
import styles from '../signals.module.css';

type PageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ category?: string | string[]; area?: string | string[]; setId?: string | string[] }>;
};

export async function generateMetadata({ params }: Pick<PageProps, 'params'>): Promise<Metadata> {
    const { id } = await params;
    const title = `Signal ${id} — Iron Bro`;
    const path = `/signals/${encodeURIComponent(id)}`;
    return {
        title,
        description: signalsPageContent.detail.seo.description,
        ...(getSiteOrigin()
            ? {
                  alternates: { canonical: path },
                  openGraph: { title, description: signalsPageContent.detail.seo.description, url: path },
              }
            : {}),
    };
}

export default async function SignalPage({ params, searchParams }: PageProps) {
    const [{ id }, query] = await Promise.all([params, searchParams]);

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <SignalDetail
                        signalId={id}
                        category={validCategory(query.category)}
                        area={validArea(query.area)}
                        setId={typeof query.setId === 'string' ? query.setId : undefined}
                    />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
