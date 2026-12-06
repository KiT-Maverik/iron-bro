import { qaContent } from '../../content/qa.content';
import styles from './qa.module.css';

type QaItem = (typeof qaContent.items)[number];

/** Each question owns its stable anchor ID, independent of the category filter. */
function QaQuestion({ item }: { item: QaItem }) {
    return (
        <details className={styles.item} id={item.id}>
            <summary>
                <span>{item.question}</span>
                <span className={styles.indicator} aria-hidden="true" />
            </summary>
            <div className={styles.answer}>
                <p>{item.answer}</p>
            </div>
        </details>
    );
}

/** No selected category means all question groups are visible. */
export function QaQuestions({ selectedCategoryId }: { selectedCategoryId?: string }) {
    return (
        <div className={styles.results}>
            {qaContent.categories
                .filter((category) => !selectedCategoryId || category.id === selectedCategoryId)
                .map((category) => (
                    <section
                        key={category.id}
                        aria-labelledby={`category-${category.id}`}
                        className={styles.group}
                    >
                        <h2 id={`category-${category.id}`}>{category.label}</h2>
                        {qaContent.items
                            .filter((item) => item.category === category.id)
                            .map((item) => <QaQuestion key={item.id} item={item} />)}
                    </section>
                ))}
        </div>
    );
}
