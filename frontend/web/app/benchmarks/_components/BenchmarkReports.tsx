import {
    benchmarkAreas,
    benchmarkReportCode,
    benchmarkReportHref,
    reportsForBenchmark,
} from '../../../content/benchmarks.content';
import { BenchmarkReportCard } from './BenchmarkReportCard';
import styles from '../benchmarks.module.css';

type Benchmark = Parameters<typeof reportsForBenchmark>[0];

/** Reports section shared by published and upcoming benchmark report cards. */
export function BenchmarkReports({ benchmark }: { benchmark: Benchmark }) {
    const reports = reportsForBenchmark(benchmark);
    const areas = Object.keys(benchmarkAreas) as (keyof typeof benchmarkAreas)[];

    return (
        <section aria-labelledby="reports-heading">
            <h2 className={styles.sectionTitle} id="reports-heading">
                Reports
            </h2>
            <ul className={styles.reportList}>
                {reports.map((report) => (
                    <li key={report.id}>
                        <BenchmarkReportCard
                            href={benchmarkReportHref(benchmark, report.id)}
                            title={`${report.title} | ${benchmarkAreas[report.area]}`}
                            code={benchmarkReportCode(benchmark, report.area)}
                            description={report.description}
                            models={report.models}
                            published
                        />
                    </li>
                ))}
                {areas
                    .filter((area) => !reports.some((report) => report.area === area))
                    .map((area) => {
                        const code = benchmarkReportCode(benchmark, area);
                        return (
                            <li key={area}>
                                <BenchmarkReportCard
                                    href={benchmarkReportHref(benchmark, code)}
                                    title={`Upcoming Report | ${benchmarkAreas[area]}`}
                                    code={code}
                                    description={`${benchmark.description} This report will cover ${benchmarkAreas[area]}.`}
                                    models={[]}
                                    published={false}
                                />
                            </li>
                        );
                    })}
            </ul>
        </section>
    );
}
