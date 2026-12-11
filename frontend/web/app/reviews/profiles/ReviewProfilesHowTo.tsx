'use client';

import { useId, useRef } from 'react';
import { Button } from '../../_components/Button';
import { ModalDialog } from '../../_components/ModalDialog';
import styles from '../reviews.module.css';

/** Explains saved review defaults without cluttering the profile editor. */
export function ReviewProfilesHowTo() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const introId = useId();

    return (
        <>
            <Button size="sm" variant="secondary" onClick={() => dialogRef.current?.showModal()}>
                How to
            </Button>
            <ModalDialog
                dialogRef={dialogRef}
                labelledBy={titleId}
                describedBy={introId}
                title="How Review Profiles work"
                className={styles.reviewProfileHelpDialog}
            >
                <p id={introId} className={styles.reviewProfileHelpIntro}>
                    Save your preferred signal filters, technology context and sampling settings once, then reuse
                    them across reviews instead of configuring every request from scratch.
                </p>
                <ul className={styles.reviewProfileHelpList}>
                    <li>
                        <strong>Only Profile name is required.</strong> All other fields are optional defaults.
                    </li>
                    <li>
                        <strong>Category, area and set lists:</strong> select multiple values within each field (OR).
                        Different filters combine with AND. An explicit selection in a review request
                        replaces that saved list; batch size is also overridden explicitly.
                    </li>
                    <li>
                        <strong>Technology lists:</strong> request values toggle the stored entries (XOR). A matching entry
                        is removed; a new entry is added. Omit the technology list to keep saved values unchanged.
                    </li>
                    <li>
                        <strong>Technology context:</strong> choose a suggestion or enter a new technology and press
                        Enter (or leave the dropdown) to create a chip. Use <code>withheld</code> by itself to
                        avoid disclosing a facet, or leave it empty for no default.
                    </li>
                </ul>
                <p className={styles.reviewProfileHelpOutro}>
                    Don&apos;t feel like filling out the form? If your coding agent is connected to Iron Bro,
                    simply ask it in chat to create or update a Review Profile for you.
                </p>
            </ModalDialog>
        </>
    );
}
