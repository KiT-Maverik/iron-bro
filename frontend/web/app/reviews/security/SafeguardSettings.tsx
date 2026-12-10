'use client';

import { useRef } from 'react';
import type { WebSafeguardPolicies_Response } from '@iron-bro/contracts/api';
import { SuperuserPermissionSwitch } from '../../account/_components/SuperuserPermissionSwitch';
import { Button } from '../../_components/Button';
import styles from '../reviews.module.css';
import { needsSecDisableConfirmation, safeguardFormValues } from './safeguardForm';

type Policy = WebSafeguardPolicies_Response['policies'][number];

function SafeguardSwitch({
    policy,
    onRequestChange,
}: {
    policy: Policy;
    onRequestChange: (form: HTMLFormElement | null, policy: Policy) => void;
}) {
    const form = useRef<HTMLFormElement>(null);
    const values = safeguardFormValues(policy);
    return (
        <form
            ref={form}
            className={styles.safeguardForm}
            action="/api/reviews/step-up/start"
            method="POST"
        >
            <input type="hidden" name="kind" value={values.kind} />
            <input type="hidden" name="category" value={values.category} />
            <input type="hidden" name="expectedRequireHumanApproval" value={values.expectedRequireHumanApproval} />
            <input type="hidden" name="requireHumanApproval" value={values.requireHumanApproval} />
            <SuperuserPermissionSwitch
                label={`${policy.category} — ${policy.label}`}
                checked={policy.requireHumanApproval}
                onChange={() => onRequestChange(form.current, policy)}
            />
        </form>
    );
}

/** Switches submit the same CAS-protected, human-verified server action as the old buttons. */
export function SafeguardSettings({ policies }: { policies: Policy[] }) {
    const warning = useRef<HTMLDialogElement>(null);
    const pending = useRef<HTMLFormElement | null>(null);
    const focusedSwitch = useRef<HTMLInputElement | null>(null);

    function requestChange(form: HTMLFormElement | null, policy: Policy) {
        if (!form) return;
        // Disabling SEC always needs an additional explicit confirmation before email OTP.
        if (needsSecDisableConfirmation(policy)) {
            pending.current = form;
            focusedSwitch.current = form.querySelector<HTMLInputElement>('input[role="switch"]');
            warning.current?.showModal();
            return;
        }
        form.requestSubmit();
    }

    function confirm() {
        const form = pending.current;
        pending.current = null;
        warning.current?.close();
        form?.requestSubmit();
    }

    return (
        <>
            <div className={styles.safeguardGrid} role="group" aria-label="Finding category safeguards">
                {policies.map((policy) => (
                    <SafeguardSwitch
                        key={policy.category}
                        policy={policy}
                        onRequestChange={requestChange}
                    />
                ))}
            </div>
            <dialog
                ref={warning}
                className={styles.consentDialog}
                aria-labelledby="sec-policy-confirm"
                onClose={() => {
                    pending.current = null;
                    focusedSwitch.current?.focus();
                    focusedSwitch.current = null;
                }}
            >
                <h2 id="sec-policy-confirm">Disable the SEC safeguard?</h2>
                <p>
                    This Iron Bro will be able to submit security findings without independent human authorization. This
                    does not change the agent&apos;s local code access, and it does not change the ordinary report
                    consent or withholding rules.
                </p>
                <p>Disabling still requires a fresh email verification code from the owner.</p>
                <div className={styles.actions}>
                    <Button type="button" variant="secondary" onClick={() => warning.current?.close()}>
                        Keep protection on
                    </Button>
                    <Button type="button" onClick={confirm}>
                        Continue to owner verification
                    </Button>
                </div>
            </dialog>
        </>
    );
}
