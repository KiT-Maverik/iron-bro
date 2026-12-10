'use client';

import { useEffect, useRef, useState } from 'react';
import type { WebSafeguardPolicies_Response } from '@iron-bro/contracts/api';
import { useSuperuser } from '../../account/_components/SuperuserProvider';
import { SuperuserTrigger } from '../../account/_components/SuperuserTrigger';
import { SuperuserPermissionSwitch } from '../../account/_components/SuperuserPermissionSwitch';
import { Button } from '../../_components/Button';
import { Chip } from '../../_components/Chip';
import { Toast } from '../../_components/Toast';
import styles from '../reviews.module.css';
import { batchDisablesSec, safeguardChanges } from './safeguardForm';

type Policy = WebSafeguardPolicies_Response['policies'][number];

/** Save only changed categories through an owner-scoped atomic CAS update. */
export function SafeguardSettings({ policies, demo = false }: { policies: Policy[]; demo?: boolean }) {
    const [baseline, setBaseline] = useState(policies);
    const [draft, setDraft] = useState<Record<string, boolean>>(
        () => Object.fromEntries(policies.map((policy) => [policy.category, policy.requireHumanApproval])),
    );
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [toastKey, setToastKey] = useState(0);
    const updates = safeguardChanges(baseline, draft);
    const warning = useRef<HTMLDialogElement>(null);
    const apply = useRef<HTMLButtonElement>(null);
    const saving = useRef(false);
    const { isAllowed } = useSuperuser();
    const canEdit = isAllowed('reviews:safeguards');

    useEffect(() => {
        if (!demo) return;
        const frame = window.requestAnimationFrame(() => {
            try {
                const stored = window.sessionStorage.getItem('ironbro:preview-safeguards:v1');
                if (!stored) return;
                const values = JSON.parse(stored) as Record<string, unknown>;
                if (!values || typeof values !== 'object' || Array.isArray(values)) return;
                const restored = policies.map((policy) => {
                    const value = values[policy.category];
                    if (typeof value !== 'boolean') return policy;
                    return {
                        ...policy,
                        requireHumanApproval: value,
                        override: value === policy.defaultRequireHumanApproval ? null : value,
                    };
                });
                setBaseline(restored);
                setDraft(Object.fromEntries(restored.map((policy) => [policy.category, policy.requireHumanApproval])));
            } catch {
                // In-memory fixture remains available.
            }
        });
        return () => window.cancelAnimationFrame(frame);
    }, [demo, policies]);

    async function persist() {
        const changed = safeguardChanges(baseline, draft);
        if (saving.current || !canEdit || !changed.length) return;
        saving.current = true;
        setPending(true);
        setError(null);
        try {
            let updated: Policy[];
            if (demo) {
                // TEMPORARY: emulate the atomic batch update without issuing a request.
                updated = baseline.map((policy) => {
                    const change = changed.find((item) => item.category === policy.category);
                    if (!change) return policy;
                    return {
                        ...policy,
                        requireHumanApproval: change.requireHumanApproval,
                        override: change.requireHumanApproval === policy.defaultRequireHumanApproval
                            ? null : change.requireHumanApproval,
                    };
                });
                try {
                    window.sessionStorage.setItem('ironbro:preview-safeguards:v1', JSON.stringify(
                        Object.fromEntries(updated.map((policy) => [policy.category, policy.requireHumanApproval])),
                    ));
                } catch {
                    // UI can still be tested without browser storage.
                }
            } else {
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
                const result = await response.json() as WebSafeguardPolicies_Response;
                updated = result.policies;
            }
            setBaseline(updated);
            setDraft(Object.fromEntries(updated.map((policy) => [
                policy.category, policy.requireHumanApproval,
            ])));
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
                    <SuperuserTrigger scopes={['reviews:safeguards']} hideWhenAuthorized>
                        Unlock
                    </SuperuserTrigger>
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
            <p className={styles.hint}>
                Require human approval before submitting findings in selected categories.
            </p>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <div className={styles.safeguardGrid} role="group" aria-label="Finding category safeguards">
                {baseline.map((policy) => (
                    <SuperuserPermissionSwitch
                        key={policy.category}
                        label={(
                            <span className={styles.safeguardLabel}>
                                <Chip
                                    variant={policy.category === 'SEC' ? 'highlighted' : 'standard'}
                                    tone={policy.category === 'SEC' ? 'positive' : 'neutral'}
                                >
                                    {policy.category}
                                </Chip>
                                <span>{policy.label}</span>
                            </span>
                        )}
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
                    This Iron Bro will be able to submit security findings without independent human authorization.
                    Its local code access and ordinary reporting consent remain unchanged.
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
