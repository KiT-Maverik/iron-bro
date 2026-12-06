import type { Metadata } from 'next';
import Link from 'next/link';
import { benchmarks } from '../../content/benchmarks.content';
import { PageHeader } from '../_components/PageHeader';
import styles from './benchmarks.module.css';

export const metadata: Metadata = {
    title: 'Benchmarks — Iron Bro',
    description: 'Explore the planned Iron Bro engineering benchmarks for AI models.',
    robots: { index: false, follow: true },
};

export default function BenchmarksPage() {
    return (
        <>
            <PageHeader
                className={styles.pageHeader}
                breadcrumbs={[{ text: 'Iron Bro', href: '/' }, { text: 'Benchmarks' }]}
                title={
                    <>
                        Know your <span>Iron Bro</span>
                    </>
                }
                description="Not all intelligence is created equal."
            />
            <ul className={styles.grid} aria-label="Benchmark types">
                {benchmarks.map((benchmark) => (
                    <li key={benchmark.slug}>
                        <Link className={styles.card} href={`/benchmarks/${benchmark.slug}`}>
                            <h2>IB {benchmark.name}</h2>
                            <p>{benchmark.question}</p>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
