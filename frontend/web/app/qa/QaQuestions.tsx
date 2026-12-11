import { qaContent } from '../../content/qa.content';
import { QaQuestion } from './_components/QaQuestion';
import { QaSection } from './_components/QaSection';
import styles from './qa.module.css';

/** No selected category means all question groups are visible. */
export function QaQuestions({ selectedCategoryId }: { selectedCategoryId?: string }) {
    return (
        <div className={styles.results}>
            {qaContent.categories
                .filter((category) => !selectedCategoryId || category.id === selectedCategoryId)
                .map((category) => (
                    <QaSection key={category.id} id={category.id} title={category.label}>
                        {qaContent.items
                            .filter((item) => item.category === category.id)
                            .map((item) => (
                                <QaQuestion
                                    key={item.id}
                                    id={item.id}
                                    question={item.question}
                                    answer={item.answer}
                                    link={'link' in item ? item.link : undefined}
                                    links={'links' in item ? item.links : undefined}
                                />
                            ))}
                    </QaSection>
                ))}
        </div>
    );
}
