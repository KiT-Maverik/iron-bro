'use client';

import { useActionState } from 'react';
import { changeSharing, type SharingState } from '../actions';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';

const initial: SharingState = { sharePath: null, error: null };
export function SharingForm({ id, sharing, allowed }: { id: string; sharing: boolean; allowed: boolean }) {
    const [result, submit, pending] = useActionState(changeSharing, initial);
    return (
        <section className={styles.panel}>
            <h2>Unlisted sharing</h2>
            <p className={styles.hint}>
                Anyone with an unlisted link can read only aggregated review statistics. Private notes, profile
                defaults, account identity and signal-set membership are never included. Rotating the link immediately
                invalidates the old link. Disabling a link revokes access; old review visibility rules are preserved.
                Legacy and Ainakin-origin Free reviews may have received an initial link automatically at creation; the
                status below reflects whether a usable link is active now.
            </p>
            <p>
                Sharing is currently <strong>{sharing ? 'enabled' : 'disabled'}</strong>.
            </p>
            {allowed ? (
                <form action={submit} className={styles.actions}>
                    <input type="hidden" name="id" value={id} />
                    <Button
                        type="submit"

                        name="sharingAction"
                        value={sharing ? 'rotate' : 'enable'}
                        disabled={pending}
                    >
                        {sharing ? 'Rotate link' : 'Enable unlisted link'}
                    </Button>
                    {sharing && (
                        <Button
                            type="submit"
                            variant="secondary"
                            name="sharingAction"
                            value="disable"
                            disabled={pending}
                        >
                            Disable
                        </Button>
                    )}
                </form>
            ) : (
                <p className={styles.warning}>
                    New sharing links are not available with current authorization. Existing links can still be revoked.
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
