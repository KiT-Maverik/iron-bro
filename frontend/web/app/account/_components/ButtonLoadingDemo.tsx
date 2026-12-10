'use client';

import { useState } from 'react';
import { Button } from '../../_components/Button';
import styles from '../account.module.css';

/** Preview of the shared Button and Loader without making a request. */
export function ButtonLoadingDemo() {
    const [loading, setLoading] = useState(false);

    return (
        <section className={styles.panel} aria-labelledby="button-loading-preview-title">
            <h2 id="button-loading-preview-title">Button loading preview</h2>
            <p className={styles.muted}>Toggle the loader to inspect its animation without making a request.</p>
            <div className={styles.actions}>
                <Button variant="secondary" onClick={() => setLoading((previous) => !previous)}>
                    Toggle loading
                </Button>
                <Button loading={loading} onClick={() => setLoading(true)}>
                    Preview action
                </Button>
            </div>
            <p className={styles.muted} role="status">
                Loading: {loading ? 'on' : 'off'}
            </p>
        </section>
    );
}
