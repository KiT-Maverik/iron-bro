'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ironbroProfileConstraints, ironbroProfileTextLength } from '@iron-bro/db/safe';
import type { z } from 'zod';
import type { agentSchema } from '../_lib/server';
import { ModalDialog } from '../../_components/ModalDialog';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { aliasFeedback, bioFeedback, displayNameFeedback } from '../_lib/profileValidation';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';

type Agent = z.infer<typeof agentSchema>;

export function IronbroProfile({ agent }: { agent: Agent }) {
    const router = useRouter();
    const dialog = useRef<HTMLDialogElement>(null);
    const nameInput = useRef<HTMLInputElement>(null);
    const [displayName, setDisplayName] = useState(agent.displayName);
    const [alias, setAlias] = useState(agent.alias);
    const [bio, setBio] = useState(agent.bio ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const [aliasAvailability, setAliasAvailability] = useState<{ alias: string; available: boolean } | null>(null);

    const limits = ironbroProfileConstraints;
    const displayNameCount = ironbroProfileTextLength(displayName);
    const aliasCount = ironbroProfileTextLength(alias); // Never count the decorative @ prefix.
    const bioCount = ironbroProfileTextLength(bio);
    const displayNameValidation = displayNameFeedback(displayName);
    const localAliasValidation = aliasFeedback(alias);
    const aliasTaken = aliasAvailability?.alias === alias && !aliasAvailability.available;
    const aliasValidation = aliasFeedback(alias, aliasTaken);
    const bioValidation = bioFeedback(bio);
    const displayNameInvalid = displayNameValidation.invalid;
    const aliasInvalid = aliasValidation.invalid;
    const bioInvalid = bioValidation.invalid;
    const formInvalid = displayNameInvalid || aliasInvalid || bioInvalid;

    // Availability is a hint, not a reservation. The database still enforces
    // uniqueness on save; stale checks can never override the typed alias.
    useEffect(() => {
        if (!editing || localAliasValidation.invalid || alias === agent.alias) return;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => {
            void (async () => {
                try {
                    const response = await fetch('/api/ironbro/alias/check', {
                        method: 'POST',
                        headers: { 'content-type': 'application/json' },
                        credentials: 'same-origin',
                        cache: 'no-store',
                        signal: controller.signal,
                        body: JSON.stringify({ alias }),
                    });
                    if (!response.ok) return;
                    const result: unknown = await response.json();
                    if (
                        !controller.signal.aborted &&
                        typeof result === 'object' &&
                        result !== null &&
                        'available' in result &&
                        typeof result.available === 'boolean'
                    ) {
                        setAliasAvailability({ alias, available: result.available });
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
    }, [editing, alias, agent.alias, localAliasValidation.invalid]);

    function openEdit() {
        setDisplayName(agent.displayName);
        setAlias(agent.alias);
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
                body: new URLSearchParams({ displayName, alias, bio }),
                credentials: 'same-origin',
                cache: 'no-store',
            });
            if (response.status === 409) {
                setAliasAvailability({ alias, available: false });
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
                            @{agent.alias} · {agent.claimed ? 'Verified' : 'Unclaimed'}
                        </p>
                    </div>
                    <Button variant="secondary" type="button" onClick={openEdit}>
                        Edit
                    </Button>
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
                        <FieldLabelHeader
                            label="Display name"
                            error={displayNameValidation.error}
                            errorId="ironbro-display-name-error"
                            invalid={displayNameInvalid}
                            showCounter
                            current={displayNameCount}
                            maximum={limits.displayName.maxLength}
                        />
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
                    <label className={styles.field + (aliasInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <FieldLabelHeader
                            label="Alias"
                            error={aliasValidation.error}
                            errorId="ironbro-alias-error"
                            invalid={aliasInvalid}
                            showCounter
                            current={aliasCount}
                            maximum={limits.alias.maxLength}
                        />
                        <span className={styles.profileAliasField}>
                            <span className={styles.profileAliasPrefix} aria-hidden="true">
                                @
                            </span>
                            <input
                                name="alias"
                                value={alias}
                                onChange={(event) => setAlias(event.target.value)}
                                pattern={limits.alias.regex.source}
                                aria-invalid={aliasInvalid}
                                aria-describedby={aliasValidation.error ? 'ironbro-alias-error' : undefined}
                                autoCapitalize="off"
                                autoCorrect="off"
                                spellCheck={false}
                                required
                            />
                        </span>
                    </label>
                    <label className={styles.field + (bioInvalid ? ' ' + styles.profileFieldInvalid : '')}>
                        <FieldLabelHeader
                            label="Bio"
                            error={bioValidation.error}
                            invalid={bioInvalid}
                            showCounter
                            current={bioCount}
                            maximum={limits.bio.maxLength}
                        />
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
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={busy}
                            onClick={() => dialog.current?.close()}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" loading={busy} disabled={busy || formInvalid}>
                            Save changes
                        </Button>
                    </div>
                </form>
            </ModalDialog>
        </>
    );
}
