import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { benchmarkAreas, benchmarks, findBenchmark } from '../../../content/benchmarks.content';
import { PageHeader } from '../../_components/PageHeader';
import styles from '../benchmarks.module.css';

type Props = { params: Promise<{ type: string }> };

export function generateStaticParams() {
    return benchmarks.map((benchmark) => ({ type: benchmark.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const benchmark = findBenchmark((await params).type);
    if (!benchmark) notFound();

    return {
        title: `IB ${benchmark.name} — Iron Bro Benchmarks`,
        description: benchmark.description,
        robots: { index: false, follow: true },
    };
}

export default async function BenchmarkPage({ params }: Props) {
    const benchmark = findBenchmark((await params).type);
    if (!benchmark) notFound();

    return (
        <>
            <PageHeader title={`IB ${benchmark.name}`} description={benchmark.description} />
            <section aria-labelledby="specializations-heading">
                <h2 className={styles.sectionTitle} id="specializations-heading">
                    Specializations
                </h2>
                <p className={styles.notice}>Planned benchmark instances. No model results are available yet.</p>
                <ul className={styles.grid}>
                    {benchmark.areas.map((area) => (
                        <li key={area}>
                            <article className={styles.instance}>
                                <h3>{benchmarkAreas[area]}</h3>
                                <p>Results not available yet.</p>
                            </article>
                        </li>
                    ))}
                </ul>
            </section>
            <Link className={styles.back} href="/benchmarks">
                All benchmarks
            </Link>
        </>
    );
}
