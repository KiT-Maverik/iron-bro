'use client';

import { useEffect, useRef, useState } from 'react';
import { ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';
import { ModalActions, ModalDialog, ModalError, useModalError } from '../../_components/ModalDialog';
import { Button } from '../../_components/Button';
import { Toast } from '../../_components/Toast';
import { SuperuserPermissions } from './SuperuserPermissions';
import { SuperuserPermissionSwitch } from './SuperuserPermissionSwitch';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import styles from '../account.module.css';

const OPEN_EVENT = 'ironbro:open-superuser-dialog';

/** UI-only notification. Access comes exclusively from the backend query, never from this event. */
export function openSuperuserModal(scopes: readonly OwnerSuperuserScope[] = []) {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: scopes }));
}

/** One modal per account/review shell; no duplicated server state or authorization context. */
export function SuperuserModal() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const submitting = useRef(false);
    const { start, complete } = useSuperuserStepUp();
    const [selectedScopes, setSelectedScopes] = useState<OwnerSuperuserScope[]>([]);
    const [singleUse, setSingleUse] = useState(true);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [activatedToast, setActivatedToast] = useState(0);
    const { error, setError, errorClosing, setErrorClosing, errorLocked } = useModalError();

    useEffect(() => {
        const open = (event: Event) => {
            if (submitting.current || dialogRef.current?.open) return;
            const requested: unknown = (event as CustomEvent<unknown>).detail;
            const scopes = Array.isArray(requested) ? requested : [];
            setSelectedScopes(ownerSuperuserScopes.filter((scope) => scopes.includes(scope)));
            setSingleUse(true);
            setChallenge(null);
            setCode('');
            setError('');
            setErrorClosing(false);
            dialogRef.current?.showModal();
        };
        window.addEventListener(OPEN_EVENT, open);
        return () => window.removeEventListener(OPEN_EVENT, open);
    }, [setError, setErrorClosing]);

    async function sendCode() {
        if (submitting.current || errorLocked || !selectedScopes.length) return;
        submitting.current = true;
        setBusy(true);
        setError('');
        setErrorClosing(false);
        try {
            const challengeId = await start.mutateAsync({ scopes: selectedScopes, singleUse });
            setChallenge(challengeId);
            setCode('');
        } catch {
            setError('could not send a confirmation code. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    async function confirm() {
        if (!challenge || submitting.current || errorLocked) return;
        submitting.current = true;
        setBusy(true);
        setError('');
        setErrorClosing(false);
        try {
            await complete.mutateAsync({ challengeId: challenge, code });
            dialogRef.current?.close();
            setActivatedToast((key) => key + 1);
            setChallenge(null);
            setCode('');
        } catch {
            setError('invalid or expired code. Please try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    return (
        <>
            <ModalDialog
                dialogRef={dialogRef}
                labelledBy="enable-superuser-title"
                title="Enable Superuser Mode"
                closeLabel="Close superuser verification"
                className={styles.superuserDialog}
                dismissDisabled={busy}
                onClose={() => {
                    setChallenge(null);
                    setCode('');
                    setSelectedScopes([]);
                    setError('');
                    setErrorClosing(false);
                }}
            >
                <SuperuserPermissions
                    scopes={selectedScopes}
                    disabled={Boolean(challenge) || busy}
                    onChange={setSelectedScopes}
                />
                <SuperuserPermissionSwitch
                    label="Auto-revoke"
                    description="Each selected operation can run once. Superuser access ends when all permissions are used."
                    checked={singleUse}
                    disabled={Boolean(challenge) || busy}
                    onChange={setSingleUse}
                />
                <form
                    className={styles.form}
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (challenge) void confirm();
                    }}
                >
                    <div
                        className={styles.superuserCodeReveal + (challenge ? ' ' + styles.superuserCodeRevealOpen : '')}
                        inert={!challenge}
                        aria-hidden={!challenge}
                    >
                        <div className={styles.superuserCodeRevealInner}>
                            <label className={styles.field}>
                                Enter confirmation code sent to your email
                                <input
                                    name="code"
                                    value={code}
                                    aria-invalid={Boolean(error)}
                                    aria-describedby={error ? 'superuser-dialog-error' : undefined}
                                    onChange={(event) => setCode(event.target.value)}
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{8}"
                                    minLength={8}
                                    maxLength={8}
                                    required={Boolean(challenge)}
                                />
                            </label>
                        </div>
                    </div>
                    <ModalError id="superuser-dialog-error" message={error} closing={errorClosing} />
                    <ModalActions>
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={busy}
                            onClick={() => dialogRef.current?.close()}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            loading={busy}
                            disabled={
                                busy ||
                                errorLocked ||
                                (challenge ? !/^[0-9]{8}$/.test(code) : selectedScopes.length === 0)
                            }
                            onClick={() => (challenge ? confirm() : sendCode())}
                        >
                            {challenge ? 'Enable for 5 minutes' : 'Send Confirmation Code'}
                        </Button>
                    </ModalActions>
                </form>
            </ModalDialog>
            {activatedToast > 0 && <Toast key={activatedToast} message="Super user mode activated" variant="warning" />}
        </>
    );
}
