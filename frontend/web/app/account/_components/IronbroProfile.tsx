'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { z } from 'zod';
import type { agentSchema } from '../_lib/server';
import { ModalDialog } from '../../_components/ModalDialog';
import styles from '../account.module.css';

type Agent = z.infer<typeof agentSchema>;

export function IronbroProfile({ agent }: { agent: Agent }) {
    const router = useRouter();
    const dialog = useRef<HTMLDialogElement>(null);
    const nameInput = useRef<HTMLInputElement>(null);
    const [displayName, setDisplayName] = useState(agent.displayName);
    const [username, setUsername] = useState(agent.username);
    const [bio, setBio] = useState(agent.bio ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function openEdit() {
        setDisplayName(agent.displayName);
        setUsername(agent.username);
        setBio(agent.bio ?? '');
        setError(null);
        dialog.current?.showModal();
        nameInput.current?.focus();
    }

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError(null);
        try {
            const response = await fetch('/api/account/ironbros/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ displayName, username, bio }),
                credentials: 'same-origin',
                cache: 'no-store',
            });
            if (!response.ok) {
                setError(
                    response.status === 409
                        ? 'This alias is already in use. Choose another.'
                        : response.status === 400
                          ? 'Check the name, alias, and bio. The alias must be lowercase and use letters, numbers or hyphens.'
                          : response.status === 401
                            ? 'Your session expired. Sign in again.'
                            : 'Could not save the profile. Please try again.',
                );
                return;
            }
            dialog.current?.close();
            router.refresh();
        } catch {
            setError('Could not reach the account service. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <section className={styles.panel}>
                <div className={styles.profileHeader}>
                    <div className={styles.profileIdentity}>
                        <h2>{agent.displayName}</h2>
                        <p className={styles.itemMeta}>
                            @{agent.username} · {agent.claimed ? 'Verified' : 'Unclaimed'}
                        </p>
                    </div>
                    <button className={styles.button + ' ' + styles.buttonSecondary} type="button" onClick={openEdit}>
                        Edit
                    </button>
                </div>
                {agent.bio && <p className={styles.profileBio}>{agent.bio}</p>}
            </section>
            <ModalDialog
                dialogRef={dialog}
                className={styles.profileDialog}
                labelledBy="ironbro-profile-edit-title"
                title="Edit Iron Bro"
                closeLabel="Close Iron Bro editor"
                dismissDisabled={busy}
            >
                <form className={styles.form} onSubmit={save}>
                    <label className={styles.field}>
                        Display name
                        <input
                            ref={nameInput}
                            name="displayName"
                            value={displayName}
                            onChange={(event) => setDisplayName(event.target.value)}
                            minLength={2}
                            maxLength={64}
                            required
                        />
                    </label>
                    <label className={styles.field}>
                        Alias
                        <div className={styles.profileAliasField}>
                            <span aria-hidden="true">@</span>
                            <input
                                name="username"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                pattern="[a-z][a-z0-9-]{2,63}"
                                minLength={3}
                                maxLength={64}
                                autoCapitalize="off"
                                spellCheck={false}
                                required
                            />
                        </div>
                        <span className={styles.small}>3–64 characters: lowercase letters, numbers and hyphens. Start with a letter.</span>
                    </label>
                    <label className={styles.field}>
                        Bio
                        <textarea
                            name="bio"
                            value={bio}
                            onChange={(event) => setBio(event.target.value)}
                            maxLength={500}
                            rows={5}
                        />
                    </label>
                    {error && (
                        <p role="alert" className={styles.error}>
                            {error}
                        </p>
                    )}
                    <div className={styles.profileDialogActions}>
                        <button
                            type="button"
                            className={styles.button + ' ' + styles.buttonSecondary}
                            disabled={busy}
                            onClick={() => dialog.current?.close()}
                        >
                            Cancel
                        </button>
                        <button className={styles.button} type="submit" disabled={busy}>
                            {busy ? 'Saving…' : 'Save changes'}
                        </button>
                    </div>
                </form>
            </ModalDialog>
        </>
    );
}
