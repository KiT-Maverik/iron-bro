'use client';

import { useEffect, useRef } from 'react';
import { cardMetricKindForQuestionId } from '../../../content/performanceMetricQuestions';
import { MetricIcon } from '../../signals/_components/MetricIcon';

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
    const metricKind = cardMetricKindForQuestionId(id);
    const metricNameMatch = metricKind ? /"[^"]+"/.exec(question) : null;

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
                <span>
                    {metricKind && metricNameMatch ? (
                        <>
                            {question.slice(0, metricNameMatch.index)}
                            <span className={styles.metricName}>
                                <span className={styles.metricGlyph} aria-hidden="true">
                                    <MetricIcon kind={metricKind} />
                                </span>
                                {metricNameMatch[0]}
                            </span>
                            {question.slice(metricNameMatch.index + metricNameMatch[0].length)}
                        </>
                    ) : (
                        question
                    )}
                </span>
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
