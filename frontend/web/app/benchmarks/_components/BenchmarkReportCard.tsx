import Link from 'next/link';

import styles from '../benchmarks.module.css';

type BenchmarkReportCardProps = {
    href: string;
    title: string;
    code: string;
    description: string;
    models: readonly string[];
    published: boolean;
};

/** One fully clickable benchmark report card, consistent with SignalCard. */
export function BenchmarkReportCard({
    href,
    title,
    code,
    description,
    models,
    published,
}: BenchmarkReportCardProps) {
    return (
        <Link className={styles.reportCard} href={href}>
            <div className={styles.reportHeading}>
                <h3>{title}</h3>
                <code>{code}</code>
            </div>
            <p>{description}</p>
            {!published && <p className={styles.reportStatus}>Not published yet.</p>}
            <ul className={styles.modelChips} aria-label="Participating models">
                {models.length > 0 ? (
                    models.map((model) => <li key={model}>{model}</li>)
                ) : (
                    <li>No models announced</li>
                )}
            </ul>
        </Link>
    );
}
