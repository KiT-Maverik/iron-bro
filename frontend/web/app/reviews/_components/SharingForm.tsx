'use client';

import { useActionState } from 'react';
import { changeSharing, type SharingState } from '../actions';
import styles from '../reviews.module.css';

const initial: SharingState = { sharePath: null, error: null };
export function SharingForm({ id, sharing, allowed }: { id: string; sharing: boolean; allowed: boolean }) {
    const [result, submit, pending] = useActionState(changeSharing, initial);
    return (
        <section className={styles.panel}>
            <h2>Unlisted sharing</h2>
            <p className={styles.hint}>
                Anyone with an unlisted link can read only aggregated review statistics. Private notes, profile
                defaults, account identity and signal-set membership are never included. Rotating the link immediately
                invalidates the old link. Disabling a link revokes access; Free-created reviews remain unlisted and can
                issue another link later.
            </p>
            <p>
                Sharing is currently <strong>{sharing ? 'enabled' : 'disabled'}</strong>.
            </p>
            {allowed ? (
                <form action={submit} className={styles.actions}>
                    <input type="hidden" name="id" value={id} />
                    <button
                        className={styles.button}
                        name="sharingAction"
                        value={sharing ? 'rotate' : 'enable'}
                        disabled={pending}
                    >
                        {sharing ? 'Rotate link' : 'Enable unlisted link'}
                    </button>
                    {sharing && (
                        <button
                            className={`${styles.button} ${styles.secondary}`}
                            name="sharingAction"
                            value="disable"
                            disabled={pending}
                        >
                            Disable
                        </button>
                    )}
                </form>
            ) : (
                <p className={styles.warning}>
                    Sharing new links requires an active Premium subscription for Premium-created reviews.
                </p>
            )}
            {result.error && (
                <p role="alert" className={styles.error}>
                    {result.error}
                </p>
            )}
            {result.sharePath && (
                <p className={styles.success}>
                    Copy this newly issued link now:
                    <a href={result.sharePath} target="_blank" rel="noreferrer">
                        {result.sharePath}
                    </a>
                    . For security it cannot be retrieved again; rotate to issue a replacement.
                </p>
            )}
        </section>
    );
}
