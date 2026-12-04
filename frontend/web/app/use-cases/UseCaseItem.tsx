import type { useCasesContent } from '../../content/useCases.content';
import styles from './page.module.css';

type UseCaseItemData = (typeof useCasesContent.items)[number];

type UseCaseItemProps = {
    item: UseCaseItemData;
    /** Optional display index. The full catalog intentionally omits it. */
    index?: string;
    /** Tier badges are visible by default in every filtered view. */
    showTierBadge?: boolean;
};

export function UseCaseItem({ item, index, showTierBadge = true }: UseCaseItemProps) {
    const tierBadge = showTierBadge && (
        <span className={item.requiresPremium ? styles.tierPremium : styles.tierFree}>
            {item.requiresPremium ? 'PREMIUM' : 'FREE'}
        </span>
    );

    return (
        <article className={styles.card} id={item.id}>
            <div className={styles.cardHeader}>
                {index && <span className={styles.index}>{index}</span>}
                <div>
                    <div className={styles.cardTitleRow}>
                        <h2>{item.title}</h2>
                        {'availability' in item && item.availability === 'planned' && (
                            <span className={styles.tierPlanned}>PLANNED</span>
                        )}
                    </div>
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
