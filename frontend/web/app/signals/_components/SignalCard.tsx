import Link from 'next/link';

import type { PublicCatalogListSignals_Output } from '@iron-bro/contracts/api';
import { categoryLabel, areaLabel } from '../_utils/categoryLabel';
import { CardMetrics } from './CardMetrics';
import { AddSignalToSet } from './AddSignalToSet';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

export type CatalogSignal = PublicCatalogListSignals_Output['signals'][number];

type SignalCardProps = {
    signal: CatalogSignal;
    backQuery: string;
    canAddToSet?: boolean;
};

/** One clickable public signal summary; details stay on the signal page. */
export function SignalCard({ signal, backQuery, canAddToSet = false }: SignalCardProps) {
    const href = '/signals/' + encodeURIComponent(signal.slug) + '?' + backQuery;
    return (
        <article className={styles.signalCard}>
            <Link className={styles.cardPrimaryLink} href={href} aria-label={`Open signal: ${signal.name}`} />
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
                <div className={styles.cardActions}>
                    <Link className={styles.readSignal} href={href}>
                        {copy.catalog.openSignal}
                    </Link>
                    {canAddToSet && <AddSignalToSet signalId={signal.id} signalCode={signal.code} />}
                </div>
            </div>
        </article>
    );
}
