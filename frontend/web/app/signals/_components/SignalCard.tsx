import Link from 'next/link';

import type { PublicCatalogListSignals_Output } from '@iron-bro/contracts/api';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import { CardMetrics } from './CardMetrics';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

export type CatalogSignal = PublicCatalogListSignals_Output['signals'][number];

type SignalCardProps = {
    signal: CatalogSignal;
    backQuery: string;
};

/** One clickable public signal summary; details stay on the signal page. */
export function SignalCard({ signal, backQuery }: SignalCardProps) {
    const href = '/signals/' + encodeURIComponent(signal.slug) + '?' + backQuery;
    return (
        <article className={styles.signalCard}>
            <Link className={styles.cardPrimaryLink} href={href} aria-label={`Open signal: ${signal.name}`}>
                <span className={styles.visuallyHidden}>Open signal</span>
            </Link>
            <div className={styles.signalMetaRow}>
                <div className={styles.signalMeta}>
                    <code>{signal.code}</code>
                    <span>
                        {signal.source === 'human' ? copy.detail.sourceLabels.human : copy.detail.sourceLabels.ai} /
                        PROPOSED
                    </span>
                </div>
                <CardMetrics performance={signal.performance} />
            </div>
            <h3>{signal.name}</h3>
            <p>{signal.summary}</p>
            <div className={styles.cardBottom}>
                <div className={styles.tags}>
                    <span>{categoryLabel(signal.category)}</span>
                    {signal.areas.map((item) => (
                        <span key={item}>{areaLabel(item)}</span>
                    ))}
                </div>
                <span className={styles.readSignal}>{copy.catalog.openSignal}</span>
            </div>
        </article>
    );
}
