import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import { SignalSetDetail } from '../SignalSetDetail';
import siteStyles from '../../page.module.css';
import styles from '../../signals/signals.module.css';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    return {
        title: `Signal set ${id} — Iron Bro`,
        description: 'Explore a curated collection of engineering review signals.',
    };
}

export default async function SetDetailsPage({ params }: Props) {
    const { id } = await params;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <SignalSetDetail setId={id} />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
