'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { privateSignalSetConstraints, ironbroProfileTextLength, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { SaveOwnedSignalSet_Input_Schema } from '@iron-bro/contracts/api';
import type { OwnedSignalSet, PaginationPageSize } from '@iron-bro/contracts/api';
import { Button } from '../../_components/Button';
import { EmptyState } from '../../_components/EmptyState';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { ModalActions, ModalDialog, ModalError } from '../../_components/ModalDialog';
import { PageControls } from '../../_components/PageControls';
import { SignalPagination } from '../../signals/_components/SignalPagination';
import { saveOwnedSignalSet, deleteOwnedSignalSet } from '../actions';
import { SignalSetCard } from '../../sets/SignalSetCard';
import { SuperuserPermissionSwitch } from '../../account/_components/SuperuserPermissionSwitch';
import { CreateSignalSetModal } from './CreateSignalSetModal';
import styles from '../reviews.module.css';
import dialogStyles from './PrivateSetsEditor.module.css';

type Props = {
    sets: OwnedSignalSet[];
    selected?: OwnedSignalSet;
    totalCount: number;
    currentPage: number;
    pageSize: PaginationPageSize;
    canEditPrivate: boolean;
    error?: string;
};

function fieldError(value: string, field: 'name' | 'description'): string | null {
    const { minLength, maxLength } = privateSignalSetConstraints[field];
    const trimmed = value.trim();
    if (field === 'name' && !trimmed) return 'Name is required';
    if (!trimmed) return null;
    if (ironbroProfileTextLength(trimmed) < minLength) return `At least ${minLength} characters`;
    if (ironbroProfileTextLength(trimmed) > maxLength) return `Maximum ${maxLength} characters`;
    if (!safeDisplayNamePattern.test(trimmed)) return 'Contains unsupported characters';
    return null;
}

/** One owner dashboard; visibility and type remain independent in the API and DB. */
export function PrivateSetsEditor({ sets, selected, totalCount, currentPage, pageSize, canEditPrivate, error }: Props) {
    const router = useRouter();
    const [creating, setCreating] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [editing, setEditing] = useState<OwnedSignalSet | undefined>(selected);
    const [name, setName] = useState(selected?.name ?? '');
    const [description, setDescription] = useState(selected?.description ?? '');
    const [signalIds, setSignalIds] = useState(selected?.signalIds?.join('\n') ?? '');
    const [visibility, setVisibility] = useState<'public' | 'private'>(selected?.visibility ?? 'private');
    const [touched, setTouched] = useState(false);
    const [saveState, saveAction, saving] = useActionState(saveOwnedSignalSet, { error: null });
    const [showSaveError, setShowSaveError] = useState(false);
    const [confirmDeletion, setConfirmDeletion] = useState(false);

    const nameError = fieldError(name, 'name');
    const descriptionError = fieldError(description, 'description');
    const parsedSignalIds = signalIds
        .split(/\r?\n/)
        .map((id) => id.trim())
        .filter(Boolean);
    const signalIdsError =
        new Set(parsedSignalIds).size !== parsedSignalIds.length
            ? 'Remove duplicate signal IDs.'
            : !SaveOwnedSignalSet_Input_Schema.shape.signalIds.safeParse(parsedSignalIds).success
              ? 'Enter valid signal UUIDs, one per line, within the allowed collection size.'
              : null;
    const canSubmit =
        !nameError &&
        !descriptionError &&
        !signalIdsError &&
        !saving &&
        (visibility === 'public' || canEditPrivate) &&
        (!editing || editing.visibility === 'public' || canEditPrivate);

    // An Edit link from the owned Signal Set detail opens the same canonical modal.
    useEffect(() => {
        if (!selected || dialogRef.current?.open) return;
        setEditing(selected);
        setName(selected.name);
        setDescription(selected.description ?? '');
        setSignalIds(selected.signalIds?.join('\n') ?? '');
        setVisibility(selected.visibility);
        setTouched(false);
        setShowSaveError(false);
        setConfirmDeletion(false);
        dialogRef.current?.showModal();
    }, [selected]);

    const totalPages = Math.ceil(totalCount / pageSize);
    const pageUrl = (page: number, size: number = pageSize) => `/reviews/sets?page=${page}&pageSize=${size}`;
    function openEditor(set?: OwnedSignalSet) {
        setEditing(set);
        setName(set?.name ?? '');
        setDescription(set?.description ?? '');
        setSignalIds(set?.signalIds?.join('\n') ?? '');
        setVisibility(set?.visibility ?? (canEditPrivate ? 'private' : 'public'));
        setTouched(false);
        setShowSaveError(false);
        setConfirmDeletion(false);
        dialogRef.current?.showModal();
    }

    return (
        <>
            <PageControls
                right={
                    <Button size="sm" onClick={() => setCreating(true)}>
                        Create set
                    </Button>
                }
            />
            {error && (
                <p className={styles.error} role="alert">
                    {error === 'in-use' ? (
                        <>
                            This Signal Set is used by a Review Profile. Remove the link from{' '}
                            <Link href="/reviews/profiles">Review Profiles</Link> before deleting it.
                        </>
                    ) : (
                        'Operation failed. Check signal IDs, duplicates, revision and your current access.'
                    )}
                </p>
            )}
            {totalCount === 0 ? (
                <EmptyState
                    message="No signal sets yet."
                    description={
                        <>
                            Signal sets group published engineering signals into reusable collections.
                            <br />
                            Use them to focus agent reviews on the checks that matter to your project.
                        </>
                    }
                />
            ) : (
                <section aria-label="Your signal sets">
                    <div className={styles.grid}>
                        {sets.map((set) => (
                            <SignalSetCard
                                key={set.id}
                                set={set}
                                developmentPreviewEnabled={false}
                                href={`/reviews/sets/${encodeURIComponent(set.id)}`}
                                metadata={`${set.visibility === 'public' ? 'Public · Community' : 'Private'} · Revision ${set.revision}`}
                            />
                        ))}
                    </div>
                    {totalPages > 0 && (
                        <SignalPagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            hasNextPage={currentPage < totalPages}
                            isFetching={false}
                            ariaLabel="Your Signal Set pages"
                            pageSizeLabel="Signal Sets per page"
                            onPageChange={(page) => router.push(pageUrl(page))}
                            onPageSizeChange={(size) => router.push(pageUrl(1, size))}
                        />
                    )}
                </section>
            )}
            {selected && (
                <div className={dialogStyles.selectionActions}>
                    <Link href="/reviews/sets">All signal sets</Link>
                    {(selected.visibility === 'public' || canEditPrivate) && (
                        <Button variant="secondary" size="sm" onClick={() => openEditor(selected)}>
                            Edit selected set
                        </Button>
                    )}
                </div>
            )}
            {creating && (
                <CreateSignalSetModal
                    canEditPrivate={canEditPrivate}
                    onClose={() => setCreating(false)}
                    onCreated={() => {
                        setCreating(false);
                        router.refresh();
                    }}
                />
            )}
            <ModalDialog
                dialogRef={dialogRef}
                title={editing ? 'Edit signal set' : 'Create signal set'}
                labelledBy="owned-set-editor-title"
                className={dialogStyles.dialog}
                dismissDisabled={saving}
            >
                <form action={saveAction} onSubmit={() => setShowSaveError(true)} className={styles.form}>
                    <ModalError message={showSaveError && !saving ? saveState.error : null} />
                    {editing && (
                        <>
                            <input type="hidden" name="setId" value={editing.id} />
                            <input type="hidden" name="revision" value={editing.revision} />
                        </>
                    )}
                    <label className={styles.field}>
                        <FieldLabelHeader
                            label="Name"
                            showCounter
                            current={ironbroProfileTextLength(name.trim())}
                            maximum={privateSignalSetConstraints.name.maxLength}
                            invalid={touched && Boolean(nameError)}
                            error={touched ? nameError : null}
                            errorId="owned-set-name-error"
                        />
                        <input
                            name="name"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setTouched(true);
                                setShowSaveError(false);
                            }}
                            required
                            minLength={privateSignalSetConstraints.name.minLength}
                            aria-invalid={touched && Boolean(nameError)}
                            aria-describedby={touched && nameError ? 'owned-set-name-error' : undefined}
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
                            disabled={!canEditPrivate}
                            onChange={(checked) => {
                                setVisibility(checked ? 'public' : 'private');
                                setShowSaveError(false);
                            }}
                        />
                    </div>
                    <label className={styles.field}>
                        <FieldLabelHeader
                            label="Description"
                            showCounter
                            current={ironbroProfileTextLength(description.trim())}
                            maximum={privateSignalSetConstraints.description.maxLength}
                            invalid={touched && Boolean(descriptionError)}
                            error={touched ? descriptionError : null}
                            errorId="owned-set-description-error"
                        />
                        <textarea
                            name="description"
                            value={description}
                            onChange={(e) => {
                                setDescription(e.target.value);
                                setTouched(true);
                                setShowSaveError(false);
                            }}
                            aria-invalid={touched && Boolean(descriptionError)}
                            aria-describedby={touched && descriptionError ? 'owned-set-description-error' : undefined}
                        />
                    </label>
                    {editing && (
                        <label className={styles.field}>
                            <FieldLabelHeader
                                label="Published signal IDs (one per line)"
                                invalid={touched && Boolean(signalIdsError)}
                                error={touched ? signalIdsError : null}
                                errorId="owned-set-signal-ids-error"
                            />
                            <textarea
                                name="signalIds"
                                rows={8}
                                value={signalIds}
                                onChange={(e) => {
                                    setSignalIds(e.target.value);
                                    setTouched(true);
                                    setShowSaveError(false);
                                }}
                                aria-invalid={touched && Boolean(signalIdsError)}
                                aria-describedby={touched && signalIdsError ? 'owned-set-signal-ids-error' : undefined}
                            />
                            <span className={dialogStyles.helpText}>Leave empty to remove all signals from this set.</span>
                        </label>
                    )}
                    <ModalActions>
                        <Button variant="secondary" disabled={saving} onClick={() => dialogRef.current?.close()}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!canSubmit} loading={saving}>
                            {editing ? 'Save revision' : 'Create'}
                        </Button>
                    </ModalActions>
                </form>
                {editing && !saving && (editing.visibility === 'public' || canEditPrivate) && (
                    <div className={dialogStyles.deleteForm}>
                        {confirmDeletion ? (
                            <>
                                <p role="alert">
                                    Deleting this set is permanent. Any Review Profiles referencing it will lose
                                    their set filter, including profiles owned by other users.
                                </p>
                                <div className={dialogStyles.deleteActions}>
                                    <Button variant="secondary" onClick={() => setConfirmDeletion(false)}>
                                        Keep set
                                    </Button>
                                    <form action={deleteOwnedSignalSet}>
                                        <input type="hidden" name="setId" value={editing.id} />
                                        <Button variant="danger" type="submit">
                                            Confirm deletion
                                        </Button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <Button variant="danger" onClick={() => setConfirmDeletion(true)}>
                                Delete this signal set
                            </Button>
                        )}
                    </div>
                )}
            </ModalDialog>
        </>
    );
}
