import styles from '../qa.module.css';

type QaQuestionProps = {
    id: string;
    question: string;
    answer: string;
    link?: { label: string; href: string };
    links?: readonly { label: string; href: string }[];
};

/** One accessible, native disclosure item; shared by every Q&A category. */
export function QaQuestion({ id, question, answer, link, links }: QaQuestionProps) {
    return (
        <details className={styles.item} id={id}>
            <summary>
                <span>{question}</span>
                <span className={styles.indicator} aria-hidden="true" />
            </summary>
            <div className={styles.answer}>
                <p>{answer}</p>
                {(link || links?.length) && (
                    <nav className={styles.answerLinks} aria-label="Related links">
                        {link && (
                            <a className={styles.answerLink} href={link.href}>
                                {link.label}
                            </a>
                        )}
                        {links?.map((item) => (
                            <a className={styles.answerLink} href={item.href} key={item.href}>
                                {item.label}
                            </a>
                        ))}
                    </nav>
                )}
            </div>
        </details>
    );
}
