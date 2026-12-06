import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { PageHeader } from '../_components/PageHeader';
import { hallOfFameContent as copy } from '../../content/hallOfFame.content';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { HallOfFameList } from './_components/HallOfFameList';
import siteStyles from '../page.module.css';
import styles from './hall-of-fame.module.css';

export const metadata: Metadata = {
    ...copy.seo,
    ...(getSiteOrigin()
        ? {
              alternates: { canonical: '/hall-of-fame' },
              openGraph: { ...copy.seo, url: '/hall-of-fame' },
          }
        : {}),
};

export default function HallOfFamePage() {
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <PageHeader
                        className={styles.hero}
                        breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: 'Community' }]}
                        title={
                            <>
                                {copy.hero.title} <span>{copy.hero.highlight}</span>
                            </>
                        }
                        lead={copy.hero.lead}
                        leadClassName={styles.lead}
                        description={copy.hero.description}
                        descriptionClassName={styles.description}
                    />
                    <HallOfFameList />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
