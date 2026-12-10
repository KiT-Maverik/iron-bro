'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { privateSignalSetConstraints, ironbroProfileTextLength, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { Button } from '../../_components/Button';
import { EmptyState } from '../../_components/EmptyState';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { ModalActions, ModalDialog } from '../../_components/ModalDialog';
import { PageControls } from '../../_components/PageControls';
import { savePrivateSet, deletePrivateSet } from '../actions';
import styles from '../reviews.module.css';
import dialogStyles from './PrivateSetsEditor.module.css';

type PrivateSet = {
    id: string;
    name: string;
    description: string | null;
    revision: number;
    signalIds?: string[];
};
type Props = {
    sets: PrivateSet[];
    selected?: PrivateSet;
    canEdit: boolean;
    error?: string;
};

function fieldError(value: string, field: 'name' | 'description'): string | null {
    const { minLength, maxLength } = privateSignalSetConstraints[field];
    const trimmed = value.trim();
    if (field === 'name' && !trimmed) return 'Name is required';
    if (!trimmed) return null;
    if (ironbroProfileTextLength(trimmed) < minLength) return `At least ${minLength} characters`;
    if (ironbroProfileTextLength(value) > maxLength || ironbroProfileTextLength(trimmed) > maxLength)
        return `Maximum ${maxLength} characters`;
    if (!safeDisplayNamePattern.test(trimmed)) return 'Contains unsupported characters';
    return null;
}

export function PrivateSetsEditor({ sets, selected, canEdit, error }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [editing, setEditing] = useState<PrivateSet | undefined>(selected);
    const [name, setName] = useState(selected?.name ?? '');
    const [description, setDescription] = useState(selected?.description ?? '');
    const [signalIds, setSignalIds] = useState(selected?.signalIds?.join('\n') ?? '');
    const [touched, setTouched] = useState(false);

    const nameError = fieldError(name, 'name');
    const descriptionError = fieldError(description, 'description');
    const canSubmit = canEdit && !nameError && !descriptionError;

    function openEditor(set?: PrivateSet) {
        setEditing(set);
        setName(set?.name ?? '');
        setDescription(set?.description ?? '');
        setSignalIds(set?.signalIds?.join('\n') ?? '');
        setTouched(false);
        dialogRef.current?.showModal();
    }

    return (
        <>
            <PageControls right={<Button size="sm" onClick={() => openEditor()} disabled={!canEdit}>Create</Button>} />
            {error && (
                <p className={styles.error} role="alert">
                    Operation failed. Check signal IDs, duplicates, revision and your current access.
                </p>
            )}
            {sets.length === 0 ? (
                <EmptyState
                    message="No private signal sets yet."
                    description={
                        <>
                            Signal sets group published engineering signals into reusable collections.
                            <br />
                            Use them to focus agent reviews on the checks that matter to your project.
                        </>
                    }
                />
            ) : (
                <div className={styles.grid}>
                    {sets.map((set) => (
                        <Link className={styles.item} key={set.id} href={`/reviews/sets?setId=${encodeURIComponent(set.id)}`}>
                            <strong>{set.name}</strong>
                            <span>{set.description ?? 'No description'}</span>
                            <small>Private · Revision {set.revision}</small>
                        </Link>
                    ))}
                </div>
            )}
            {selected && (
                <div className={dialogStyles.selectionActions}>
                    <Link href="/reviews/sets">All signal sets</Link>
                    {canEdit && <Button variant="secondary" size="sm" onClick={() => openEditor(selected)}>Edit selected set</Button>}
                </div>
            )}
            {!canEdit && (
                <p className={styles.hint}>
                    The High Ground is required to create or modify private sets. Your existing sets remain readable.
                </p>
            )}
            <ModalDialog dialogRef={dialogRef} title={editing ? 'Edit signal set' : 'Create signal set'}
                labelledBy="private-set-editor-title" className={dialogStyles.dialog}>
                <form action={savePrivateSet} className={styles.form}>
                    {editing && (
                        <>
                            <input type="hidden" name="setId" value={editing.id} />
                            <input type="hidden" name="revision" value={editing.revision} />
                        </>
                    )}
                    <label className={styles.field}>
                        <FieldLabelHeader label="Name" showCounter current={ironbroProfileTextLength(name)}
                            maximum={privateSignalSetConstraints.name.maxLength}
                            invalid={touched && Boolean(nameError)}
                            error={touched ? nameError : null} errorId="private-set-name-error" />
                        <input name="name" value={name} onChange={(e) => { setName(e.target.value); setTouched(true); }}
                            required minLength={privateSignalSetConstraints.name.minLength}
                            aria-invalid={touched && Boolean(nameError)}
                            aria-describedby={touched && nameError ? 'private-set-name-error' : undefined} />
                    </label>
                    <label className={styles.field}>
                        <FieldLabelHeader label="Description" showCounter current={ironbroProfileTextLength(description)}
                            maximum={privateSignalSetConstraints.description.maxLength}
                            invalid={touched && Boolean(descriptionError)}
                            error={touched ? descriptionError : null} errorId="private-set-description-error" />
                        <textarea name="description" value={description}
                            onChange={(e) => { setDescription(e.target.value); setTouched(true); }}
                            aria-invalid={touched && Boolean(descriptionError)}
                            aria-describedby={touched && descriptionError ? 'private-set-description-error' : undefined} />
                    </label>
                    <label className={styles.field}>
                        Published signal IDs (one per line)
                        <textarea name="signalIds" rows={8} value={signalIds}
                            onChange={(e) => setSignalIds(e.target.value)} />
                    </label>
                    <fieldset className={dialogStyles.visibility}>
                        <legend>Visibility</legend>
                        <label><input type="radio" name="visibility" value="private" defaultChecked /> Private</label>
                        <label><input type="radio" name="visibility" value="community" disabled /> Community (not available yet)</label>
                    </fieldset>
                    <ModalActions>
                        <Button variant="secondary" onClick={() => dialogRef.current?.close()}>Cancel</Button>
                        <Button type="submit" disabled={!canSubmit}>{editing ? 'Save revision' : 'Create set'}</Button>
                    </ModalActions>
                </form>
                {editing && canEdit && (
                    <form action={deletePrivateSet} className={dialogStyles.deleteForm}>
                        <input type="hidden" name="setId" value={editing.id} />
                        <Button variant="danger" type="submit">Delete this signal set</Button>
                    </form>
                )}
            </ModalDialog>
        </>
    );
}
