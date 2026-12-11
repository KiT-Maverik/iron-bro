'use client';

import { Button } from '../../_components/Button';
import styles from '../account.module.css';

/** Keep a temporary News API failure inside the account section, with a retry path. */
export default function NewsError({ reset }: { reset: () => void }) {
    return (
        <section className={styles.panel} role="alert">
            <h2>News temporarily unavailable</h2>
            <p className={styles.muted}>We could not load the latest news. Please try again.</p>
            <Button type="button" onClick={reset}>
                Try again
            </Button>
        </section>
    );
}
