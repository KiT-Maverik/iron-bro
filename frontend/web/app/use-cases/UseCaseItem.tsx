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

    if ('steps' in item) {
        return (
            <article className={styles.algorithm} id={item.id}>
                <div className={styles.algorithmHeader}>
                    {index && <span className={styles.index}>{index}</span>}
                    <h2>{item.title}</h2>
                    {tierBadge}
                </div>
                <div className={styles.algorithmSteps}>
                    {item.steps.map((step) => (
                        <section className={styles.algorithmStep} key={step.number}>
                            <span className={styles.algorithmNumber}>{step.number}</span>
                            <h3>{step.title}</h3>
                            {step.paragraphs.map((paragraph, paragraphIndex) => (
                                <p key={paragraphIndex}>
                                    {paragraph.split('`withheld`').map((part, partIndex) => (
                                        <span key={partIndex}>
                                            {partIndex > 0 && <code className={styles.algorithmCode}>withheld</code>}
                                            {part}
                                        </span>
                                    ))}
                                </p>
                            ))}
                        </section>
                    ))}
                </div>
                <div className={styles.algorithmOutro}>
                    <h3>{item.outro.headline}</h3>
                    {item.outro.paragraphs.map((paragraph, paragraphIndex) => (
                        <p key={paragraphIndex}>{paragraph}</p>
                    ))}
                </div>
            </article>
        );
    }

    return (
        <article className={styles.card} id={item.id}>
            <div className={styles.cardHeader}>
                {index && <span className={styles.index}>{index}</span>}
                <div>
                    <div className={styles.cardTitleRow}>
                        <h2>{item.title}</h2>
                        {tierBadge}
                        {'availability' in item && item.availability === 'planned' && (
                            <span className={styles.tierPlanned}>PLANNED</span>
                        )}
                    </div>
                    <p className={styles.hook}>{item.hook}</p>
                </div>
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
