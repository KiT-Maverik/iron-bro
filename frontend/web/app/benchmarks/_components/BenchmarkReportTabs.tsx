'use client';

import { useState } from 'react';

import { Tab, TabPanel } from '../../_components/TabPanel';
import styles from '../benchmarks.module.css';

type DocumentTab = 'report' | 'protocol';

type BenchmarkReportTabsProps = {
    reportMarkdownUrl?: string;
    protocolMarkdownUrl?: string;
};

/** One document viewport with mutually exclusive Report and Protocol tabs. */
export function BenchmarkReportTabs({ reportMarkdownUrl, protocolMarkdownUrl }: BenchmarkReportTabsProps) {
    const [tab, setTab] = useState<DocumentTab>('report');
    const documentUrl = tab === 'report' ? reportMarkdownUrl : protocolMarkdownUrl;

    return (
        <>
            <TabPanel<DocumentTab>
                value={tab}
                onChange={setTab}
                ariaLabel="Benchmark report documents"
                panelId="benchmark-report-tab-content"
                id="benchmark-report-tabs"
            >
                <Tab value="report">Report</Tab>
                <Tab value="protocol">Protocol</Tab>
            </TabPanel>
            <section
                id="benchmark-report-tab-content"
                role="tabpanel"
                aria-labelledby={`benchmark-report-tabs-tab-${tab === 'report' ? 0 : 1}`}
                tabIndex={0}
                className={styles.reportTabContent}
            >
                {documentUrl ? (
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
