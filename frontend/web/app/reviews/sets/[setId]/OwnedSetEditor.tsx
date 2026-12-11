'use client';

import { useActionState, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OwnedSignalSet } from '@iron-bro/contracts/api';
import { Button } from '../../../_components/Button';
import { PageControls } from '../../../_components/PageControls';
import { ModalActions, ModalDialog } from '../../../_components/ModalDialog';
import { SuperuserPermissionSwitch } from '../../../account/_components/SuperuserPermissionSwitch';
import { saveOwnedSignalSet, deleteOwnedSignalSet } from '../../actions';
import styles from '../../reviews.module.css';
import dialogStyles from '../PrivateSetsEditor.module.css';

export function OwnedSetEditor({
    set,
    canEditPrivate,
}: {
    set: OwnedSignalSet;
    canEditPrivate: boolean;
}) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState(set.name);
    const [description, setDescription] = useState(set.description ?? '');
    const [visibility, setVisibility] = useState(set.visibility);
    const [state, action, saving] = useActionState(saveOwnedSignalSet, { error: null });
    const canEdit = set.visibility === 'public' || canEditPrivate;

    function cancel() {
        setName(set.name);
        setDescription(set.description ?? '');
        setVisibility(set.visibility);
        setEditing(false);
    }

    return (
        <>
            <form action={action} className={dialogStyles.inlineForm}>
                <PageControls
                    right={
                        <>
                            {editing ? (
                                <>
                                    <Button variant="secondary" size="sm" disabled={saving} onClick={cancel}>Cancel</Button>
                                    <Button type="submit" size="sm" loading={saving} disabled={!name.trim()}>Save</Button>
                                </>
                            ) : (
                                <>
                                    <Button variant="danger" size="sm" disabled={!canEdit} onClick={() => dialogRef.current?.showModal()}>Delete</Button>
                                    <Button variant="secondary" size="sm" disabled={!canEdit} onClick={() => setEditing(true)}>Edit</Button>
                                    <Button variant="secondary" size="sm" onClick={() => router.push(set.visibility === 'public' && set.slug ? `/sets/${encodeURIComponent(set.slug)}` : `/sets/preview/${encodeURIComponent(set.id)}`)}>View page</Button>
                                </>
                            )}
                        </>
                    }
                />
                {editing && state.error && <p role="alert" className={styles.error}>{state.error}</p>}
                <input type="hidden" name="setId" value={set.id} />
                <input type="hidden" name="revision" value={set.revision} />
                <input type="hidden" name="signalIds" value={set.signalIds?.join('\n') ?? ''} />
                <input type="hidden" name="visibility" value={visibility} />
                <div className={dialogStyles.inlineNameRow}>
                    <label className={styles.field}>
                        Name
                        <input name="name" value={name} disabled={!editing || saving} required onChange={(event) => setName(event.target.value)} />
                    </label>
                    <SuperuserPermissionSwitch
                        label={visibility === 'public' ? 'Public access' : 'Private access'}
                        ariaLabel="Public access"
                        description={visibility === 'public' ? 'This set is available to other community members in the catalog.' : 'This set is available only to you.'}
                        checked={visibility === 'public'}
                        disabled={!editing || saving || !canEditPrivate}
                        onChange={(checked) => setVisibility(checked ? 'public' : 'private')}
                    />
                </div>
                <label className={styles.field}>
                    Description
                    <textarea name="description" value={description} disabled={!editing || saving} onChange={(event) => setDescription(event.target.value)} />
                </label>
            </form>
            <ModalDialog dialogRef={dialogRef} title="Delete signal set" labelledBy={titleId} className={dialogStyles.dialog}>
                <p>Deleting this set is permanent. Review Profiles referencing it will lose their set filter.</p>
                <form action={deleteOwnedSignalSet}>
                    <input type="hidden" name="setId" value={set.id} />
                    <ModalActions>
                        <Button variant="secondary" onClick={() => dialogRef.current?.close()}>Cancel</Button>
                        <Button variant="danger" type="submit">Delete</Button>
                    </ModalActions>
                </form>
            </ModalDialog>
        </>
    );
}
