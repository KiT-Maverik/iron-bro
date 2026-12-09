'use client';

import { useRef, type FormEvent } from 'react';
import type { WebSafeguardPolicies_Response } from '@iron-bro/contracts/api';
import styles from '../reviews.module.css';
import { needsSecDisableConfirmation, safeguardFormValues } from './safeguardForm';

type Policy = WebSafeguardPolicies_Response['policies'][number];

/** Every change goes through the server-side human email OTP challenge. */
export function SafeguardSettings({ policies }: { policies: Policy[] }) {
    const warning = useRef<HTMLDialogElement>(null);
    const pending = useRef<HTMLFormElement | null>(null);
    const approved = useRef<HTMLFormElement | null>(null);
    const trigger = useRef<HTMLButtonElement | null>(null);

    function onChange(event: FormEvent<HTMLFormElement>, policy: Policy) {
        if (approved.current === event.currentTarget) {
            approved.current = null;
            return;
        }
        // Disabling SEC needs a SECOND, explicit browser confirmation before OTP.
        if (needsSecDisableConfirmation(policy)) {
            event.preventDefault();
            pending.current = event.currentTarget;
            trigger.current =
                event.nativeEvent instanceof SubmitEvent
                    ? (event.nativeEvent.submitter as HTMLButtonElement | null)
                    : null;
            warning.current?.showModal();
        }
    }

    function confirm() {
        const form = pending.current;
        pending.current = null;
        warning.current?.close();
        if (form) {
            approved.current = form;
            form.requestSubmit();
        }
    }
    return (
        <>
            <div className={styles.grid}>
                {policies.map((policy) => (
                    <section className={styles.item} key={policy.category} aria-label={policy.label}>
                        <strong>
                            {policy.category} — {policy.label}
                        </strong>
                        <p>{policy.requireHumanApproval ? 'Human authorization required' : 'No category safeguard'}</p>
                        <p className={styles.hint}>
                            {policy.override === null
                                ? 'Using the system default.'
                                : 'Custom override for this Iron Bro.'}
                            {policy.category === 'SEC' && ' SEC is protected by default.'}
                        </p>
                        <form
                            action="/api/reviews/step-up/start"
                            method="POST"
                            onSubmit={(event) => onChange(event, policy)}
                        >
                            <input type="hidden" name="kind" value={safeguardFormValues(policy).kind} />
                            <input type="hidden" name="category" value={safeguardFormValues(policy).category} />
                            <input
                                type="hidden"
                                name="expectedRequireHumanApproval"
                                value={safeguardFormValues(policy).expectedRequireHumanApproval}
                            />
                            <input
                                type="hidden"
                                name="requireHumanApproval"
                                value={safeguardFormValues(policy).requireHumanApproval}
                            />
                            <button className={styles.button} type="submit">
                                {policy.requireHumanApproval ? 'Disable safeguard' : 'Require human authorization'}
                            </button>
                        </form>
                    </section>
                ))}
            </div>
            <dialog
                ref={warning}
                className={styles.consentDialog}
                aria-labelledby="sec-policy-confirm"
                onClose={() => {
                    pending.current = null;
                    trigger.current?.focus();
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
                    <button
                        type="button"
                        className={styles.button + ' ' + styles.secondary}
                        onClick={() => warning.current?.close()}
                    >
                        Keep protection on
                    </button>
                    <button type="button" className={styles.button} onClick={confirm}>
                        Continue to owner verification
                    </button>
                </div>
            </dialog>
        </>
    );
}
