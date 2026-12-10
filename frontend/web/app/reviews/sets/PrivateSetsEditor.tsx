'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { privateSignalSetConstraints, ironbroProfileTextLength, safeDisplayNamePattern } from '@iron-bro/db/safe';
import type { OwnedSignalSet, PaginationPageSize } from '@iron-bro/contracts/api';
import { Button } from '../../_components/Button';
import { EmptyState } from '../../_components/EmptyState';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { ModalActions, ModalDialog } from '../../_components/ModalDialog';
import { PageControls } from '../../_components/PageControls';
import { SignalPagination } from '../../signals/_components/SignalPagination';
import { saveOwnedSignalSet, deleteOwnedSignalSet } from '../actions';
import styles from '../reviews.module.css';
import cardStyles from '../../signals/signals.module.css';
import setStyles from '../../sets/sets.module.css';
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
    if (ironbroProfileTextLength(value) > maxLength || ironbroProfileTextLength(trimmed) > maxLength)
        return `Maximum ${maxLength} characters`;
    if (!safeDisplayNamePattern.test(trimmed)) return 'Contains unsupported characters';
    return null;
}

/** One owner dashboard; visibility and type remain independent in the API and DB. */
export function PrivateSetsEditor({ sets, selected, totalCount, currentPage, pageSize, canEditPrivate, error }: Props) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [editing, setEditing] = useState<OwnedSignalSet | undefined>(selected);
    const [name, setName] = useState(selected?.name ?? '');
    const [description, setDescription] = useState(selected?.description ?? '');
    const [signalIds, setSignalIds] = useState(selected?.signalIds?.join('\n') ?? '');
    const [visibility, setVisibility] = useState<'public' | 'private'>(selected?.visibility ?? 'private');
    const [touched, setTouched] = useState(false);

    const nameError = fieldError(name, 'name');
    const descriptionError = fieldError(description, 'description');
    const canSubmit =
        !nameError &&
        !descriptionError &&
        (visibility === 'public' || canEditPrivate) &&
        (!editing || editing.visibility === 'public' || canEditPrivate);

    const totalPages = Math.ceil(totalCount / pageSize);
    const pageUrl = (page: number, size: number = pageSize) => `/reviews/sets?page=${page}&pageSize=${size}`;
    function openEditor(set?: OwnedSignalSet) {
        setEditing(set);
        setName(set?.name ?? '');
        setDescription(set?.description ?? '');
        setSignalIds(set?.signalIds?.join('\n') ?? '');
        setVisibility(set?.visibility ?? (canEditPrivate ? 'private' : 'public'));
        setTouched(false);
        dialogRef.current?.showModal();
    }

    return (
        <>
            <PageControls
                right={
                    <Button size="sm" onClick={() => openEditor()}>
                        Create
                    </Button>
                }
            />
            {error && (
                <p className={styles.error} role="alert">
                    Operation failed. Check signal IDs, duplicates, revision and your current access.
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
                    <div className={cardStyles.signalList}>
                        {sets.map((set) => (
                            <Link
                                className={[cardStyles.signalCard, setStyles.card].join(' ')}
                                key={set.id}
                                href={`/reviews/sets?setId=${encodeURIComponent(set.id)}&page=${currentPage}&pageSize=${pageSize}`}
                            >
                                <div className={setStyles.cardHeader}>
                                    <h3>{set.name}</h3>
                                </div>
                                <p>{set.description ?? 'A curated selection of engineering review signals.'}</p>
                                <small className={dialogStyles.cardMeta}>
                                    {set.visibility === 'public' ? 'Public · Community' : 'Private'} · Revision{' '}
                                    {set.revision}
                                </small>
                            </Link>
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
            <ModalDialog
                dialogRef={dialogRef}
                title={editing ? 'Edit signal set' : 'Create signal set'}
                labelledBy="owned-set-editor-title"
                className={dialogStyles.dialog}
            >
                <form action={saveOwnedSignalSet} className={styles.form}>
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
                            current={ironbroProfileTextLength(name)}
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
                            }}
                            required
                            minLength={privateSignalSetConstraints.name.minLength}
                            aria-invalid={touched && Boolean(nameError)}
                            aria-describedby={touched && nameError ? 'owned-set-name-error' : undefined}
                        />
                    </label>
                    <label className={styles.field}>
                        <FieldLabelHeader
                            label="Description"
                            showCounter
                            current={ironbroProfileTextLength(description)}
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
                            }}
                            aria-invalid={touched && Boolean(descriptionError)}
                            aria-describedby={touched && descriptionError ? 'owned-set-description-error' : undefined}
                        />
                    </label>
                    <label className={styles.field}>
                        Published signal IDs (one per line)
                        <textarea
                            name="signalIds"
                            rows={8}
                            value={signalIds}
                            onChange={(e) => setSignalIds(e.target.value)}
                        />
                    </label>
                    <fieldset className={dialogStyles.visibility}>
                        <legend>Visibility</legend>
                        <label>
                            <input
                                type="radio"
                                name="visibility"
                                value="private"
                                checked={visibility === 'private'}
                                disabled={!canEditPrivate}
                                onChange={() => setVisibility('private')}
                            />{' '}
                            Private
                        </label>
                        <label>
                            <input
                                type="radio"
                                name="visibility"
                                value="public"
                                checked={visibility === 'public'}
                                onChange={() => setVisibility('public')}
                            />{' '}
                            Public (Community)
                        </label>
                    </fieldset>
                    <ModalActions>
                        <Button variant="secondary" onClick={() => dialogRef.current?.close()}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!canSubmit}>
                            {editing ? 'Save revision' : 'Create set'}
                        </Button>
                    </ModalActions>
                </form>
                {editing && (editing.visibility === 'public' || canEditPrivate) && (
                    <form action={deleteOwnedSignalSet} className={dialogStyles.deleteForm}>
                        <input type="hidden" name="setId" value={editing.id} />
                        <Button variant="danger" type="submit">
                            Delete this signal set
                        </Button>
                    </form>
                )}
            </ModalDialog>
        </>
    );
}
