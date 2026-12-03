import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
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
                    <header className={styles.hero}>
                        <span className={styles.eyebrow}>{copy.hero.eyebrow}</span>
                        <h1>
                            {copy.hero.title} <span>{copy.hero.highlight}</span>
                        </h1>
                        <p className={styles.lead}>{copy.hero.lead}</p>
                        <p className={styles.description}>{copy.hero.description}</p>
                    </header>
                    <HallOfFameList />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
