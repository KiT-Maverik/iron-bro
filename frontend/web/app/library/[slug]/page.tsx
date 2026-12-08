import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { BookDetail } from '../BookDetail';
import siteStyles from '../../page.module.css';
import styles from '../library.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    return { title: `Book: ${slug} — Iron Bro`, robots: { index: false } };
}

export default async function BookPage({ params }: Props) {
    const { slug } = await params;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <BookDetail slug={slug} />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
