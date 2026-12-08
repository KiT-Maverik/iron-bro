'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import styles from './ReverseCaptcha.module.css';

const GREETED_KEY = 'iron-bro:reverse-captcha:greeted:v1';

const ANSWERS = [
    '0.3',
    '0.30000000000000004',
    'It depends on the specification.',
    'Let me implement my own engine.',
] as const;

/**
 * A one-time, client-only greeting, not a CAPTCHA or access-control mechanism.
 * Every answer produces the same punchline.
 */
export function ReverseCaptcha() {
    const pathname = usePathname();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const dismissedThisVisit = useRef(false);
    const [showToast, setShowToast] = useState(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        // The greeting must never be displayed on the homepage.
        // Returning home before answering leaves it eligible for a later visit.
        if (pathname === '/') {
            if (dialog.open) dialog.close();
            return;
        }

        if (pathname === null || dismissedThisVisit.current || dialog.open) return;

        try {
            if (window.localStorage.getItem(GREETED_KEY) === 'true') return;
        } catch {
            // Storage may be blocked (privacy mode, browser settings).
            // The in-memory flag still prevents repeat greetings this visit.
        }

        dialog.showModal();
    }, [pathname]);

    useEffect(() => {
        if (!showToast) return;
        const timeout = window.setTimeout(() => setShowToast(false), 3500);
        return () => window.clearTimeout(timeout);
    }, [showToast]);

    function rememberGreeting() {
        dismissedThisVisit.current = true;
        try {
            window.localStorage.setItem(GREETED_KEY, 'true');
        } catch {
            // The greeting remains dismissed until the application is reloaded.
        }
    }

    function dismissGreeting() {
        rememberGreeting();
        dialogRef.current?.close();
    }

    function selectAnswer() {
        dismissGreeting();
        setShowToast(true);
    }

    return (
        <>
            <dialog
                ref={dialogRef}
                className={styles.dialog}
                aria-labelledby="reverse-captcha-title"
                aria-describedby="reverse-captcha-description"
                onCancel={rememberGreeting}
            >
                <div className={styles.header}>
                    <span className={styles.eyebrow}>
                        <span aria-hidden="true" className={styles.indicator} />
                        IRON BRO SECURITY
                    </span>
                    <button
                        type="button"
                        className={styles.closeButton}
                        aria-label="Dismiss greeting"
                        onClick={dismissGreeting}
                    >
                        ×
                    </button>
                </div>

                <h2 className={styles.title} id="reverse-captcha-title">
                    Prove you&apos;re a <span>robot.</span>
                </h2>
                <p className={styles.description} id="reverse-captcha-description">
                    A quick intelligence check. Meatbags may struggle.
                </p>

                <div className={styles.challenge}>
                    <span className={styles.challengeLabel}>CHALLENGE_001</span>
                    <p>
                        What is <code>0.2 + 0.1</code>?
                    </p>
                </div>

                <div className={styles.answers} role="group" aria-label="Choose your answer">
                    {ANSWERS.map((answer) => (
                        <button type="button" key={answer} className={styles.answer} onClick={selectAnswer}>
                            {answer}
                        </button>
                    ))}
                </div>

                <p className={styles.footnote}>No CAPTCHA. Reverse CAPTCHA. We trust robots here.</p>
            </dialog>

            {showToast && (
                <div className={styles.toast} role="status" aria-live="polite">
                    <span className={styles.toastIndicator} aria-hidden="true" />
                    Nice try, meatbag.
                </div>
            )}
        </>
    );
}
