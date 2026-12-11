'use client';

import { useRef, useState } from 'react';
import type { WebSafeguardPolicies_Response } from '@iron-bro/contracts/api';
import { useSuperuserAccess } from '../../account/_components/useSuperuserAccess';
import { useSuperuserStepUp } from '../../account/_components/useSuperuserStepUp';
import { SuperuserTrigger } from '../../account/_components/SuperuserTrigger';
import { SuperuserPermissionSwitch } from '../../account/_components/SuperuserPermissionSwitch';
import { Button } from '../../_components/Button';
import { Chip } from '../../_components/Chip';
import { Toast } from '../../_components/Toast';
import styles from '../reviews.module.css';
import { batchDisablesSec, safeguardChanges } from './safeguardForm';

type Policy = WebSafeguardPolicies_Response['policies'][number];

/** Save only changed categories through an owner-scoped atomic CAS update. */
export function SafeguardSettings({ policies }: { policies: Policy[] }) {
    const [baseline, setBaseline] = useState(policies);
    const [draft, setDraft] = useState<Record<string, boolean>>(() =>
        Object.fromEntries(policies.map((policy) => [policy.category, policy.requireHumanApproval])),
    );
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [toastKey, setToastKey] = useState(0);
    const updates = safeguardChanges(baseline, draft);
    const warning = useRef<HTMLDialogElement>(null);
    const apply = useRef<HTMLButtonElement>(null);
    const saving = useRef(false);
    const { isAllowed } = useSuperuserAccess();
    const { refreshAccess } = useSuperuserStepUp();
    const canEdit = isAllowed('reviews:safeguards');

    async function persist() {
        const changed = safeguardChanges(baseline, draft);
        if (saving.current || !canEdit || !changed.length) return;
        saving.current = true;
        setPending(true);
        setError(null);
        try {
            const response = await fetch('/api/reviews/settings', {
                method: 'POST',
                credentials: 'same-origin',
                cache: 'no-store',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ action: 'safeguards-update', payload: { updates: changed } }),
            });
            if (!response.ok) {
                if (response.status === 409) throw new Error('Safeguard settings changed elsewhere. Refresh the page.');
                throw new Error('Could not update safeguards. Try again.');
            }
            const result = (await response.json()) as WebSafeguardPolicies_Response;
            const updated: Policy[] = result.policies;
            setBaseline(updated);
            await refreshAccess().catch(() => undefined);
            setDraft(Object.fromEntries(updated.map((policy) => [policy.category, policy.requireHumanApproval])));
            setToastKey((key) => key + 1);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Could not update safeguards.');
        } finally {
            saving.current = false;
            setPending(false);
            apply.current?.focus();
        }
    }

    function requestSave() {
        if (!canEdit) return;
        void persist();
    }

    function applyChanges() {
        if (!canEdit || !updates.length || pending) return;
        setError(null);
        if (batchDisablesSec(updates)) {
            warning.current?.showModal();
            return;
        }
        requestSave();
    }

    function confirmSecurityDisable() {
        warning.current?.close();
        requestSave();
    }

    return (
        <>
            {toastKey > 0 && <Toast key={toastKey} message="Safeguards updated" />}
            <div className={styles.safeguardHeading}>
                <h2>Finding submission safeguards</h2>
                <div className={styles.safeguardActions}>
                    <SuperuserTrigger scopes={['reviews:safeguards']} hideWhenAuthorized />
                    <Button
                        ref={apply}
                        disabled={!canEdit || !updates.length || pending}
                        loading={pending}
                        onClick={applyChanges}
                    >
                        Apply
                    </Button>
                </div>
            </div>
            <p className={styles.hint}>Require human approval before submitting findings in selected categories.</p>
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
            <div className={styles.safeguardGrid} role="group" aria-label="Finding category safeguards">
                {baseline.map((policy) => (
                    <SuperuserPermissionSwitch
                        key={policy.category}
                        label={
                            <span className={styles.safeguardLabel}>
                                <Chip
                                    variant={policy.category === 'SEC' ? 'highlighted' : 'standard'}
                                    tone={policy.category === 'SEC' ? 'positive' : 'neutral'}
                                >
                                    {policy.category}
                                </Chip>
                                <span>{policy.label}</span>
                            </span>
                        }
                        ariaLabel={`${policy.category} ${policy.label}`}
                        danger={policy.category === 'SEC' && !(draft[policy.category] ?? policy.requireHumanApproval)}
                        checked={draft[policy.category] ?? policy.requireHumanApproval}
                        disabled={pending || !canEdit}
                        onChange={(checked) => {
                            setError(null);
                            setDraft((previous) => ({ ...previous, [policy.category]: checked }));
                        }}
                    />
                ))}
            </div>
            <dialog
                ref={warning}
                className={styles.consentDialog}
                aria-labelledby="sec-policy-confirm"
                onClose={() => apply.current?.focus()}
            >
                <h2 id="sec-policy-confirm">Disable the SEC safeguard?</h2>
                <p>
                    This Iron Bro will be able to submit security findings without independent human authorization. Its
                    local code access and ordinary reporting consent remain unchanged.
                </p>
                <div className={styles.actions}>
                    <Button type="button" variant="secondary" onClick={() => warning.current?.close()}>
                        Keep protection on
                    </Button>
                    <Button type="button" onClick={confirmSecurityDisable}>
                        Continue
                    </Button>
                </div>
            </dialog>
        </>
    );
}
