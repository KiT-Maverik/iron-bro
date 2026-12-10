'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { WebSafeguardPolicies_Response } from '@iron-bro/contracts/api';
import { SuperuserPermissionSwitch } from '../../account/_components/SuperuserPermissionSwitch';
import { Button } from '../../_components/Button';
import { Chip } from '../../_components/Chip';
import styles from '../reviews.module.css';
import { batchDisablesSec, prioritizeSecuritySafeguard, safeguardChanges } from './safeguardForm';

type Policy = WebSafeguardPolicies_Response['policies'][number];

/**
 * Draft switches locally. Apply submits exactly the changed categories in one
 * owner-verified, compare-and-swap transaction. Never claim success optimistically.
 */
export function SafeguardSettings({ policies }: { policies: Policy[] }) {
    const [draft, setDraft] = useState<Record<string, boolean>>(
        () => Object.fromEntries(policies.map((policy) => [policy.category, policy.requireHumanApproval])),
    );
    const updates = safeguardChanges(policies, draft);
    const displayPolicies = prioritizeSecuritySafeguard(policies);
    const warning = useRef<HTMLDialogElement>(null);
    const form = useRef<HTMLFormElement>(null);
    const apply = useRef<HTMLButtonElement>(null);
    const confirmed = useRef(false);

    function submit(event: FormEvent<HTMLFormElement>) {
        if (updates.length === 0) {
            event.preventDefault();
            return;
        }
        if (confirmed.current) {
            confirmed.current = false;
            return;
        }
        if (batchDisablesSec(updates)) {
            event.preventDefault();
            warning.current?.showModal();
        }
    }

    function confirm() {
        confirmed.current = true;
        warning.current?.close();
        form.current?.requestSubmit();
    }

    return (
        <>
            <form
                ref={form}
                action="/api/reviews/step-up/start"
                method="POST"
                onSubmit={submit}
            >
                <input type="hidden" name="kind" value="safeguards-update" />
                <input type="hidden" name="updates" value={JSON.stringify({ updates })} />
                <div className={styles.safeguardHeading}>
                    <h2>Finding submission safeguards</h2>
                    <Button ref={apply} type="submit" disabled={updates.length === 0}>
                        Apply
                    </Button>
                </div>
                <p className={styles.hint}>
                    Require human approval before submitting findings in selected categories.
                    Changes are saved together after email verification.
                </p>
                <div className={styles.safeguardGrid} role="group" aria-label="Finding category safeguards">
                    {displayPolicies.map((policy) => (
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
                            onChange={(checked) => setDraft((previous) => ({
                                ...previous,
                                [policy.category]: checked,
                            }))}
                        />
                    ))}
                </div>
            </form>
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
                <p>The entire set of changed safeguards will still require a fresh owner email code.</p>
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
