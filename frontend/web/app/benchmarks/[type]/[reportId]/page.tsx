import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { benchmarkReportHref, findBenchmark, resolveBenchmarkReport } from '../../../../content/benchmarks.content';
import { PageHeader } from '../../../_components/PageHeader';
import { BenchmarkReportTabs } from '../../_components/BenchmarkReportTabs';
import styles from '../../benchmarks.module.css';

type Props = { params: Promise<{ type: string; reportId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { type, reportId } = await params;
    const benchmark = findBenchmark(type);
    const report = benchmark && resolveBenchmarkReport(benchmark, reportId);
    if (!benchmark || !report) notFound();

    return {
        title: `${report.code}: ${report.title} — Iron Bro Benchmarks`,
        description: report.description,
        robots: { index: false, follow: true },
    };
}

export default async function BenchmarkReportPage({ params }: Props) {
    const { type, reportId } = await params;
    const benchmark = findBenchmark(type);
    const report = benchmark && resolveBenchmarkReport(benchmark, reportId);
    if (!benchmark || !report) notFound();

    // Preserve old deep links when category report prefixes change.
    if (!report.published && reportId !== report.code) {
        permanentRedirect(benchmarkReportHref(benchmark, report.code));
    }

    return (
        <article className={styles.reportPage}>
            <PageHeader
                className={styles.pageHeader}
                breadcrumbs={[
                    { text: 'Iron Bro', href: '/' },
                    { text: 'Benchmarks', href: '/benchmarks' },
                    { text: benchmark.code, href: `/benchmarks/${benchmark.slug}` },
                    { text: report.code },
                ]}
                title={report.title}
                description={report.description}
            />
            <BenchmarkReportTabs
                reportMarkdownUrl={report.reportMarkdownUrl}
                protocolMarkdownUrl={report.protocolMarkdownUrl}
            />
        </article>
    );
}
