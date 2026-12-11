import Link from 'next/link';
import type { PublicCardPerformance } from '@iron-bro/contracts/api';
import { CardMetrics } from '../signals/_components/CardMetrics';
import { areaLabel, categoryLabel } from '../signals/_utils/categoryLabel';
import styles from '../signals/signals.module.css';
import setStyles from './sets.module.css';

export type SignalSetCardData = {
    id: string;
    name: string;
    description: string | null;
    signalCount?: number;
    performance?: PublicCardPerformance | null;
    categories?: readonly string[];
    areas?: readonly string[];
};

function CoverageFacet({ label, values }: { label: string; values: readonly string[] }) {
    if (!values.length) return null;
    return (
        <div className={setStyles.facet} role="group" aria-label={label}>
            <div className={setStyles.facetTags} title={values.join(', ')}>
                {values.map((value) => (
                    <span className={setStyles.tag} key={value}>
                        {value}
                    </span>
                ))}
            </div>
        </div>
    );
}

/** Shared catalog/account Signal Set card; private metadata is never fetched from public endpoints. */
export function SignalSetCard({
    set,
    href,
    visibility,
    developmentPreviewEnabled = true,
}: {
    set: SignalSetCardData;
    href: string;
    visibility?: 'public' | 'private';
    developmentPreviewEnabled?: boolean;
}) {
    return (
        <article className={[styles.signalCard, setStyles.card].join(' ')}>
            <Link
                className={styles.cardPrimaryLink}
                href={href}
                aria-label={`Explore signal set: ${set.name}`}
            />
            {visibility && (
                <div className={setStyles.visibilityHeader}>
                    <span className={setStyles[visibility]}>{visibility === 'public' ? 'Public' : 'Private'}</span>
                </div>
            )}
            <div className={setStyles.cardHeader}>
                <h3>{set.name}</h3>
                {set.signalCount !== undefined && (
                    <CardMetrics
                        performance={set.performance ?? null}
                        signalCount={set.signalCount}
                        signalCountHref={href}
                        developmentPreviewEnabled={developmentPreviewEnabled}
                    />
                )}
            </div>
            <p>{set.description ?? 'A curated selection of engineering review signals.'}</p>
            {(Boolean(set.categories?.length) || Boolean(set.areas?.length)) && (
                <div className={setStyles.coverage}>
                    <CoverageFacet label="Categories" values={(set.categories ?? []).map(categoryLabel)} />
                    <CoverageFacet label="Review areas" values={(set.areas ?? []).map(areaLabel)} />
                </div>
            )}
        </article>
    );
}
