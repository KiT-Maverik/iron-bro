import styles from '../qa.module.css';

type QaQuestionProps = {
    id: string;
    question: string;
    answer: string;
    link?: { label: string; href: string };
};

/** One accessible, native disclosure item; shared by every Q&A category. */
export function QaQuestion({ id, question, answer, link }: QaQuestionProps) {
    return (
        <details className={styles.item} id={id}>
            <summary>
                <span>{question}</span>
                <span className={styles.indicator} aria-hidden="true" />
            </summary>
            <div className={styles.answer}>
                <p>{answer}</p>
                {link && (
                    <a className={styles.answerLink} href={link.href}>
                        {link.label}
                    </a>
                )}
            </div>
        </details>
    );
}
