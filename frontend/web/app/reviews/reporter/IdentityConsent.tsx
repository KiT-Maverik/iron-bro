'use client';

import { useRef } from 'react';
import styles from '../reviews.module.css';

/** Optional real-world identity is never demanded to use Iron Bro. */
export function IdentityConsent({ hasPersonalIdentity }: { hasPersonalIdentity: boolean }) {
    const firstRef = useRef<HTMLDialogElement>(null);
    const secondRef = useRef<HTMLDialogElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const authorizedSubmit = useRef(false);

    const close = () => {
        firstRef.current?.close();
        secondRef.current?.close();
        triggerRef.current?.focus();
    };

    return (
        <div className={styles.form}>
            {hasPersonalIdentity && (
                <div className={styles.warning}>
                    <strong>Existing personal data is hidden.</strong>
                    <p>
                        Blank edit fields do not erase saved values. Use the explicit clear checkboxes for removal.
                        You can reveal your current values only after fresh independent sign-in.
                    </p>
                    <form action="/api/reviews/step-up/start" method="POST">
                        <input type="hidden" name="kind" value="identity-read" />
                        <button type="submit" className={styles.button + ' ' + styles.secondary}>
                            Verify and reveal my current private fields
                        </button>
                    </form>
                </div>
            )}
            <form
                ref={formRef}
                className={styles.form}
                method="POST"
                action="/api/reviews/step-up/start"
                onSubmit={(event) => {
                    if (authorizedSubmit.current) return;
                    event.preventDefault();
                    firstRef.current?.showModal();
                }}
            >
                <input type="hidden" name="kind" value="identity-update" />
                <fieldset className={styles.fieldset}>
                    <legend>Optional real-world identity</legend>
                    <p className={styles.hint}>
                        Add or replace a value, or explicitly clear it. Empty inputs leave the existing value
                        untouched. You can remain pseudonymous and use all the same features.
                    </p>
                    {([
                        ['firstName', 'First name', 120],
                        ['lastName', 'Last name', 120],
                        ['linkedinId', 'LinkedIn personal /in/ identifier (not URL)', 100],
                    ] as const).map(([key, label, maxLength]) => (
                        <div key={key} className={styles.identityField}>
                            <label className={styles.field}>
                                {label}
                                <input name={key} maxLength={maxLength} autoComplete="off" />
                            </label>
                            <label>
                                <input type="checkbox" name={'clear_' + key} /> Remove saved {label.toLowerCase()}
                            </label>
                        </div>
                    ))}
                    <label className={styles.field}>
                        Hall of Fame visibility (independent opt-in)
                        <select name="showOnLeaderboard" defaultValue="">
                            <option value="">Leave unchanged</option>
                            <option value="true">Display my credited published proposals</option>
                            <option value="false">Do not display my proposals</option>
                        </select>
                    </label>
                    <label className={styles.field}>
                        <span>
                            <input type="checkbox" name="consentToPersonalAttribution" required /> I acknowledge that
                            revealing my name or LinkedIn can link earlier and future findings to me or my employer.
                            There are no additional features for identified users.
                        </span>
                    </label>
                </fieldset>
                <button type="submit" ref={triggerRef} className={styles.button}>
                    Review optional identity change
                </button>
            </form>
            <dialog
                ref={firstRef}
                className={styles.consentDialog}
                aria-labelledby="identity-warning-title"
                onClose={() => triggerRef.current?.focus()}
            >
                <h2 id="identity-warning-title">Think twice, meatbag.</h2>
                <p>
                    Your earlier and future security findings may become associated with your real identity
                    or employer, even when no company or repository is submitted. This disclosure can have
                    professional and contractual consequences. It adds public recognition, not functionality.
                </p>
                <p>You may remove your personal fields later. Choosing anonymity is always the safer default.</p>
                <div className={styles.actions}>
                    <button type="button" className={styles.button} onClick={close}>
                        Thanks, Iron Bro. Keep my identity private.
                    </button>
                    <button type="button" className={styles.button + ' ' + styles.secondary} onClick={() => {
                        firstRef.current?.close();
                        secondRef.current?.showModal();
                    }}>
                        Feed my ego. Privacy be damned.
                    </button>
                </div>
            </dialog>
            <dialog
                ref={secondRef}
                className={styles.consentDialog}
                aria-labelledby="identity-drama-title"
                onClose={() => triggerRef.current?.focus()}
            >
                <div className={styles.hoodedRobot} aria-hidden="true">
                    <svg viewBox="0 0 240 170" role="img">
                        <path d="M36 152 Q38 59 120 10 Q203 59 204 152 M59 146 L70 66 Q120 36 170 66 L181 146"
                            fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
                        <path d="M82 77 H158 V129 Q120 151 82 129 Z M94 102 H111 M129 102 H146 M104 123 H137"
                            stroke="currentColor" fill="none" strokeWidth="5" strokeLinecap="round" />
                        <circle cx="138" cy="102" r="5" fill="#ff4848" />
                    </svg>
                </div>
                <h2 id="identity-drama-title">Ah, little one…</h2>
                <p>
                    A dangerous path you chose. I will not pretend recognition makes your reports safer.
                    But protected security outcomes still require your explicit approval, check by check.
                </p>
                <p><strong>Your ego may be reckless. Your Iron Bro isn&apos;t.</strong></p>
                <div className={styles.actions}>
                    <button type="button" className={styles.button} onClick={close}>
                        Keep my identity private
                    </button>
                    <button type="button" className={styles.button + ' ' + styles.secondary} onClick={() => {
                        authorizedSubmit.current = true;
                        secondRef.current?.close();
                        formRef.current?.requestSubmit();
                    }}>
                        Continue to independent verification
                    </button>
                </div>
            </dialog>
        </div>
    );
}
