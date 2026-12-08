import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { benchmarks, findBenchmark } from '../../../content/benchmarks.content';
import { PageHeader } from '../../_components/PageHeader';
import { BenchmarkReports } from '../_components/BenchmarkReports';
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
            <PageHeader
                className={styles.pageHeader}
                breadcrumbs={[
                    { text: 'Iron Bro', href: '/' },
                    { text: 'Benchmarks', href: '/benchmarks' },
                    { text: benchmark.code },
                ]}
                title={`IB ${benchmark.name}`}
                description={benchmark.description}
            />
            <BenchmarkReports benchmark={benchmark} />
        </>
    );
}
