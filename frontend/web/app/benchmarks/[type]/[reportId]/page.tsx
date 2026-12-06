import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
    benchmarkAreas,
    benchmarks,
    benchmarkReportHref,
    findBenchmark,
    resolveBenchmarkReport,
} from '../../../../content/benchmarks.content';
import { PageHeader } from '../../../_components/PageHeader';
import styles from '../../benchmarks.module.css';

type Props = { params: Promise<{ type: string; reportId: string }> };

export function generateStaticParams() {
    return benchmarks.flatMap((benchmark) =>
        Object.keys(benchmarkAreas).map((area) => ({
            type: benchmark.slug,
            reportId: benchmark.code + '-' + area,
        })),
    );
}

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

function MarkdownDocumentPanel({ title, url, id }: { title: string; url?: string; id: string }) {
    return (
        <section className={styles.documentPanel} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            <div className={styles.documentDivider} />
            {url ? (
                <a href={url} target="_blank" rel="noopener noreferrer" className={styles.documentLink}>
                    Open Markdown document <span aria-hidden="true">↗</span>
                </a>
            ) : (
                <p>The Markdown document has not been published yet.</p>
            )}
        </section>
    );
}

export default async function BenchmarkReportPage({ params }: Props) {
    const { type, reportId } = await params;
    const benchmark = findBenchmark(type);
    const report = benchmark && resolveBenchmarkReport(benchmark, reportId);
    if (!benchmark || !report) notFound();

    return (
        <article className={styles.reportPage}>
            <PageHeader
                className={styles.pageHeader}
                title={
                    <>
                        <span className={styles.reportCode}>{report.code}:</span> {report.title}
                    </>
                }
                description={report.description}
            />
            <div className={styles.reportDocuments}>
                <MarkdownDocumentPanel id="benchmark-report-document" title="Report" url={report.reportMarkdownUrl} />
                <MarkdownDocumentPanel
                    id="benchmark-protocol-document"
                    title="Protocol"
                    url={report.protocolMarkdownUrl}
                />
            </div>
            <Link className={styles.back} href={`/benchmarks/${benchmark.slug}`}>
                All IB {benchmark.name} reports
            </Link>
        </article>
    );
}
