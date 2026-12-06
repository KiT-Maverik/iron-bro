'use client';

import { useState } from 'react';

import { Tab, TabPanel } from '../../_components/TabPanel';
import styles from '../benchmarks.module.css';

type DocumentTab = 'report' | 'protocol' | 'trends';

type BenchmarkReportTabsProps = {
    reportMarkdownUrl?: string;
    protocolMarkdownUrl?: string;
};

/** One viewport with mutually exclusive Report, Protocol, and Trend tabs. */
export function BenchmarkReportTabs({ reportMarkdownUrl, protocolMarkdownUrl }: BenchmarkReportTabsProps) {
    const [tab, setTab] = useState<DocumentTab>('report');
    const documentUrl = tab === 'report' ? reportMarkdownUrl : protocolMarkdownUrl;

    return (
        <>
            <TabPanel<DocumentTab>
                value={tab}
                onChange={setTab}
                ariaLabel="Benchmark report sections"
                panelId="benchmark-report-tab-content"
                id="benchmark-report-tabs"
            >
                <Tab value="report">Report</Tab>
                <Tab value="protocol">Protocol</Tab>
                <Tab value="trends">Trends</Tab>
            </TabPanel>
            <section
                id="benchmark-report-tab-content"
                role="tabpanel"
                aria-labelledby={`benchmark-report-tabs-tab-${tab === 'report' ? 0 : tab === 'protocol' ? 1 : 2}`}
                tabIndex={0}
                className={styles.reportTabContent}
            >
                {tab === 'trends' ? (
                    <p>This section will show historical trends in model status across multiple benchmark reports.</p>
                ) : documentUrl ? (
                    <a href={documentUrl} target="_blank" rel="noopener noreferrer" className={styles.documentLink}>
                        Open Markdown document <span aria-hidden="true">↗</span>
                    </a>
                ) : (
                    <p>The Markdown document has not been published yet.</p>
                )}
            </section>
        </>
    );
}
