import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
    benchmarkAreas,
    benchmarkReportCode,
    benchmarkReportHref,
    benchmarks,
    findBenchmark,
    reportsForBenchmark,
} from '../../../content/benchmarks.content';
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

    const reports = reportsForBenchmark(benchmark);
    const areas = Object.keys(benchmarkAreas) as (keyof typeof benchmarkAreas)[];

    return (
        <>
            <PageHeader
                className={styles.pageHeader}
                title={`IB ${benchmark.name}`}
                description={
                    <>
                        <span className={styles.subtitleLine}>{benchmark.description}</span>
                        {benchmark.details.map((detail) => (
                            <span className={styles.subtitleLine} key={detail}>{detail}</span>
                        ))}
                    </>
                }
            />
            <section aria-labelledby="reports-heading">
                <h2 className={styles.sectionTitle} id="reports-heading">
                    Reports
                </h2>
                <ul className={styles.reportList}>
                    {reports.map((report) => (
                        <li key={report.id}>
                            <article className={styles.instance}>
                                <div className={styles.reportHeading}>
                                    <h3>
                                        <Link href={benchmarkReportHref(benchmark, report.id)}>
                                            {report.title} | {benchmarkAreas[report.area]}
                                        </Link>
                                    </h3>
                                    <code>{benchmarkReportCode(benchmark, report.area)}</code>
                                </div>
                                <p>{report.description}</p>
                                <ul className={styles.modelChips} aria-label="Participating models">
                                    {report.models.map((model) => (
                                        <li key={model}>{model}</li>
                                    ))}
                                </ul>
                            </article>
                        </li>
                    ))}
                    {areas
                        .filter((area) => !reports.some((report) => report.area === area))
                        .map((area) => (
                            <li key={area}>
                                <article className={styles.instance}>
                                    <div className={styles.reportHeading}>
                                        <h3>
                                            <Link href={benchmarkReportHref(benchmark, benchmarkReportCode(benchmark, area))}>
                                                Upcoming Report | {benchmarkAreas[area]}
                                            </Link>
                                        </h3>
                                        <code>{benchmarkReportCode(benchmark, area)}</code>
                                    </div>
                                    <p>
                                        {benchmark.description} This report will cover {benchmarkAreas[area]}.
                                    </p>
                                    <p className={styles.reportStatus}>Not published yet.</p>
                                    <ul className={styles.modelChips} aria-label="Participating models">
                                        <li>No models announced</li>
                                    </ul>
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
