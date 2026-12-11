'use client';

import { useId, useRef, useState, useEffect, type FormEvent } from 'react';
import { privateSignalSetConstraints, ironbroProfileTextLength, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { Button } from '../../_components/Button';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { ModalActions, ModalDialog, ModalError } from '../../_components/ModalDialog';
import { SuperuserPermissionSwitch } from '../../account/_components/SuperuserPermissionSwitch';
import { createSignalSet } from '../../signals/_components/ownedSetActions';
import styles from '../reviews.module.css';
import dialogStyles from './PrivateSetsEditor.module.css';

export function CreateSignalSetModal({
    canEditPrivate,
    signalId,
    onCreated,
    onClose,
}: {
    canEditPrivate: boolean;
    signalId?: string;
    onCreated: (set: { id: string; name: string }) => void;
    onClose: () => void;
}) {
    const id = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const busy = useRef(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [visibility, setVisibility] = useState<'private' | 'public'>(canEditPrivate ? 'private' : 'public');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (dialog && !dialog.open) dialog.showModal();
    }, []);

    const nameLength = ironbroProfileTextLength(name.trim());
    const descriptionLength = ironbroProfileTextLength(description.trim());
    const nameValid =
        nameLength >= privateSignalSetConstraints.name.minLength &&
        nameLength <= privateSignalSetConstraints.name.maxLength &&
        safeDisplayNamePattern.test(name.trim());
    const descriptionValid =
        !description.trim() ||
        (descriptionLength >= privateSignalSetConstraints.description.minLength &&
            descriptionLength <= privateSignalSetConstraints.description.maxLength &&
            safeDisplayNamePattern.test(description.trim()));

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy.current || !nameValid || !descriptionValid) return;
        const form = new FormData(event.currentTarget);
        busy.current = true;
        setSaving(true);
        setError(null);
        try {
            const result = await createSignalSet(form, signalId);
            if ('error' in result) setError(result.error);
            else onCreated(result);
        } catch {
            setError('Could not create the signal set.');
        } finally {
            busy.current = false;
            setSaving(false);
        }
    }

    return (
        <ModalDialog
            dialogRef={dialogRef}
            title="Create signal set"
            labelledBy={id}
            className={dialogStyles.dialog}
            dismissDisabled={saving}
            canDismiss={() => !busy.current}
            onClose={onClose}
        >
            <form onSubmit={submit} className={styles.form}>
                <ModalError message={error} />
                <label className={styles.field}>
                    <FieldLabelHeader
                        label="Name"
                        showCounter
                        current={nameLength}
                        maximum={privateSignalSetConstraints.name.maxLength}
                        invalid={Boolean(name) && !nameValid}
                    />
                    <input
                        name="name"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        aria-invalid={Boolean(name) && !nameValid}
                    />
                </label>
                <div className={styles.field}>
                    <span>Access</span>
                    <input type="hidden" name="visibility" value={visibility} />
                    <SuperuserPermissionSwitch
                        label={visibility === 'public' ? 'Public access' : 'Private access'}
                        ariaLabel="Public access"
                        description={
                            visibility === 'public'
                                ? 'This set is available to other community members in the catalog.'
                                : 'This set is available only to you.'
                        }
                        checked={visibility === 'public'}
                        disabled={!canEditPrivate || saving}
                        onChange={(checked) => setVisibility(checked ? 'public' : 'private')}
                    />
                </div>
                <label className={styles.field}>
                    <FieldLabelHeader
                        label="Description"
                        showCounter
                        current={descriptionLength}
                        maximum={privateSignalSetConstraints.description.maxLength}
                        invalid={!descriptionValid}
                    />
                    <textarea
                        name="description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        aria-invalid={!descriptionValid}
                    />
                </label>
                <ModalActions>
                    <Button variant="secondary" disabled={saving} onClick={() => dialogRef.current?.close()}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={!nameValid || !descriptionValid || saving} loading={saving}>
                        Create
                    </Button>
                </ModalActions>
            </form>
        </ModalDialog>
    );
}
