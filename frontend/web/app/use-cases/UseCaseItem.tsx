import type { useCasesContent } from '../../content/useCases.content';
import { Chip } from '../_components/Chip';
import styles from './page.module.css';

type UseCaseItemData = (typeof useCasesContent.items)[number];

type UseCaseItemProps = {
    item: UseCaseItemData;
    /** Optional display index. The full catalog intentionally omits it. */
    index?: string;
    /** Access category labels are visible by default in every filtered view. */
    showTierBadge?: boolean;
};

export function UseCaseItem({ item, index, showTierBadge = true }: UseCaseItemProps) {
    const tierBadge = showTierBadge && (
        <Chip tone={item.accessCategory === 'the-high-ground' ? 'premium' : 'free'} className={styles.tierBadge}>
            {item.accessCategory === 'the-high-ground' ? 'The High Ground' : 'Ainakin Slopwalker'}
        </Chip>
    );

    return (
        <article
            className={`${styles.card} ${item.id === 'distributed-multi-agent-review' ? styles.flagshipCase : ''}`}
            id={item.id}
        >
            <div className={styles.cardHeader}>
                {index && <span className={styles.index}>{index}</span>}
                <div>
                    <h2>{item.title}</h2>
                    <p className={styles.hook}>{item.hook}</p>
                </div>
                {tierBadge}
            </div>
            <div className={styles.details}>
                <div>
                    <h3>The problem</h3>
                    <p>{item.challenge}</p>
                </div>
                <div>
                    <h3>The Iron Bro move</h3>
                    <p>{item.approach}</p>
                </div>
            </div>
            <p className={styles.payoff}>{item.value}</p>
        </article>
    );
}
