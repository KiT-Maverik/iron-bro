'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
    ironbroProfileConstraints,
    ironbroProfileTextLength,
} from '@iron-bro/db/safe';
import type { z } from 'zod';
import type { agentSchema } from '../_lib/server';
import { ModalDialog } from '../../_components/ModalDialog';
import { CharacterCounter } from '../../_components/CharacterCounter';
import { aliasFeedback, bioFeedback, displayNameFeedback } from '../_lib/profileValidation';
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
    const [editing, setEditing] = useState(false);
    const [aliasAvailability, setAliasAvailability] = useState<{ username: string; available: boolean } | null>(null);

    const limits = ironbroProfileConstraints;
    const displayNameCount = ironbroProfileTextLength(displayName);
    const usernameCount = ironbroProfileTextLength(username); // Never count the decorative @ prefix.
    const bioCount = ironbroProfileTextLength(bio);
    const displayNameValidation = displayNameFeedback(displayName);
    const localAliasValidation = aliasFeedback(username);
    const aliasTaken = aliasAvailability?.username === username && !aliasAvailability.available;
    const aliasValidation = aliasFeedback(username, aliasTaken);
    const bioValidation = bioFeedback(bio);
    const displayNameInvalid = displayNameValidation.invalid;
    const usernameInvalid = aliasValidation.invalid;
    const bioInvalid = bioValidation.invalid;
    const formInvalid = displayNameInvalid || usernameInvalid || bioInvalid;

    // Availability is a hint, not a reservation. The database still enforces
    // uniqueness on save; stale checks can never override the typed alias.
    useEffect(() => {
        if (!editing || localAliasValidation.invalid || username === agent.username) return;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => {
            void (async () => {
                try {
                    const response = await fetch(
                        '/api/account/ironbros/alias-availability?username=' + encodeURIComponent(username),
                        { credentials: 'same-origin', cache: 'no-store', signal: controller.signal },
                    );
                    if (!response.ok) return;
                    const result: unknown = await response.json();
                    if (
                        !controller.signal.aborted &&
                        typeof result === 'object' && result !== null &&
                        'available' in result && typeof result.available === 'boolean'
                    ) {
                        setAliasAvailability({ username, available: result.available });
                    }
                } catch {
                    // Transient check errors must not prevent saving: POST is authoritative.
                }
            })();
        }, 400);
        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [editing, username, agent.username, localAliasValidation.invalid]);

    function openEdit() {
        setDisplayName(agent.displayName);
        setUsername(agent.username);
        setBio(agent.bio ?? '');
        setError(null);
        setAliasAvailability(null);
        setEditing(true);
        dialog.current?.showModal();
        nameInput.current?.focus();
    }

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || formInvalid) return;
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
            if (response.status === 409) {
                setAliasAvailability({ username, available: false });
                return;
            }
            if (!response.ok) {
                setError(
                    response.status === 400
                        ? 'Check the name, alias and bio for invalid characters or length.'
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
                onClose={() => setEditing(false)}
            >
                <form className={styles.form} onSubmit={save}>
                    <label className={styles.field + (displayNameInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <span className={styles.profileFieldHeader}>
                            <span className={styles.profileFieldHeading}>
                                <span>Display name</span>
                                {displayNameValidation.error && (
                                    <span id="ironbro-display-name-error" role="status">: {displayNameValidation.error}</span>
                                )}
                            </span>
                            <CharacterCounter
                                current={displayNameCount}
                                maximum={limits.displayName.maxLength}
                                invalid={displayNameInvalid}
                            />
                        </span>
                        <input
                            ref={nameInput}
                            name="displayName"
                            value={displayName}
                            onChange={(event) => setDisplayName(event.target.value)}
                            aria-invalid={displayNameInvalid}
                            aria-describedby={displayNameValidation.error ? 'ironbro-display-name-error' : undefined}
                            required
                        />
                    </label>
                    <label className={styles.field + (usernameInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <span className={styles.profileFieldHeader}>
                            <span className={styles.profileFieldHeading}>
                                <span>Alias</span>
                                {aliasValidation.error && (
                                    <span id="ironbro-alias-error" role="status">
                                        {aliasValidation.error === 'Alias is taken'
                                            ? ' is taken'
                                            : ': ' + aliasValidation.error}
                                    </span>
                                )}
                            </span>
                            <CharacterCounter
                                current={usernameCount}
                                maximum={limits.username.maxLength}
                                invalid={usernameInvalid}
                            />
                        </span>
                        <span className={styles.profileAliasField}>
                            <span className={styles.profileAliasPrefix} aria-hidden="true">@</span>
                            <input
                                name="username"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                pattern={limits.username.regex.source}
                                aria-invalid={usernameInvalid}
                                aria-describedby={aliasValidation.error ? 'ironbro-alias-error' : undefined}
                                autoCapitalize="off"
                                autoCorrect="off"
                                spellCheck={false}
                                required
                            />
                        </span>
                    </label>
                    <label className={styles.field + (bioInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <span className={styles.profileFieldHeader}>
                            <span>Bio</span>
                            <CharacterCounter
                                current={bioCount}
                                maximum={limits.bio.maxLength}
                                invalid={bioInvalid}
                            />
                        </span>
                        <textarea
                            name="bio"
                            value={bio}
                            onChange={(event) => setBio(event.target.value)}
                            aria-invalid={bioInvalid}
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
                        <button className={styles.button} type="submit" disabled={busy || formInvalid}>
                            {busy ? 'Saving…' : 'Save changes'}
                        </button>
                    </div>
                </form>
            </ModalDialog>
        </>
    );
}
