'use client';

import { useEffect, useRef } from 'react';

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
    const detailsRef = useRef<HTMLDetailsElement>(null);

    useEffect(() => {
        const revealLinkedAnswer = () => {
            if (window.location.hash !== `#${id}`) return;
            const details = detailsRef.current;
            if (!details) return;
            details.open = true;
            window.requestAnimationFrame(() => details.scrollIntoView({ block: 'start' }));
        };
        revealLinkedAnswer();
        window.addEventListener('hashchange', revealLinkedAnswer);
        return () => window.removeEventListener('hashchange', revealLinkedAnswer);
    }, [id]);

    return (
        <details ref={detailsRef} className={styles.item} id={id}>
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
