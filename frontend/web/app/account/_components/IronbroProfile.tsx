'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
    ironbroProfileConstraints,
    ironbroProfileLengthValid,
    ironbroProfileTextLength,
    reservedIronbroUsernames,
} from '@iron-bro/db/safe';
import type { z } from 'zod';
import type { agentSchema } from '../_lib/server';
import { ModalDialog } from '../../_components/ModalDialog';
import { CharacterCounter } from '../../_components/CharacterCounter';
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

    const limits = ironbroProfileConstraints;
    const displayNameCount = ironbroProfileTextLength(displayName);
    const usernameCount = ironbroProfileTextLength(username); // Never count the decorative @ prefix.
    const bioCount = ironbroProfileTextLength(bio);
    const displayNameInvalid = !ironbroProfileLengthValid(displayName, limits.displayName) ||
        !ironbroProfileLengthValid(displayName.trim(), limits.displayName);
    const usernameInvalid =
        !ironbroProfileLengthValid(username, limits.username) ||
        !limits.username.regex.test(username) ||
        reservedIronbroUsernames.some((reserved) => reserved === username);
    const bioInvalid = !ironbroProfileLengthValid(bio, limits.bio) ||
        !ironbroProfileLengthValid(bio.trim(), limits.bio);
    const formInvalid = displayNameInvalid || usernameInvalid || bioInvalid;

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
            if (!response.ok) {
                setError(
                    response.status === 409
                        ? 'This alias is already in use. Choose another.'
                        : response.status === 400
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
            >
                <form className={styles.form} onSubmit={save}>
                    <label className={styles.field + (displayNameInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <span className={styles.profileFieldHeader}>
                            <span>Display name</span>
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
                            required
                        />
                    </label>
                    <label className={styles.field + (usernameInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <span className={styles.profileFieldHeader}>
                            <span>Alias</span>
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
                                aria-describedby="ironbro-alias-hint"
                                autoCapitalize="off"
                                autoCorrect="off"
                                spellCheck={false}
                                required
                            />
                        </span>
                        <span className={styles.small} id="ironbro-alias-hint">
                            {limits.username.minLength}–{limits.username.maxLength} characters: lowercase letters, numbers and hyphens. Start with a letter.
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
