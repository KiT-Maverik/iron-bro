'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CreateSignalSetModal } from '../../reviews/sets/CreateSignalSetModal';
import { Toast } from '../../_components/Toast';
import { addSignalToOwnedSet, listSignalSetChoices } from './ownedSetActions';
import styles from './AddSignalToSet.module.css';

const storageKey = 'ironbro:last-signal-set';
type Choices = Awaited<ReturnType<typeof listSignalSetChoices>>['sets'];
let lastChoice: string | null = null;

function readLastChoice() {
    try {
        return window.sessionStorage.getItem(storageKey) ?? lastChoice;
    } catch {
        return lastChoice;
    }
}
function rememberChoice(id: string) {
    lastChoice = id;
    try {
        window.sessionStorage.setItem(storageKey, id);
    } catch {
        // The current page can still remember the selection when storage is unavailable.
    }
}

export function AddSignalToSet({ signalId, signalCode }: { signalId: string; signalCode: string }) {
    const menuId = useId();
    const root = useRef<HTMLDivElement>(null);
    const toggle = useRef<HTMLButtonElement>(null);
    const busy = useRef(false);
    const [pending, setPending] = useState(false);
    const [open, setOpen] = useState(false);
    const [creating, setCreating] = useState(false);
    const [canEditPrivate, setCanEditPrivate] = useState(false);
    const [choices, setChoices] = useState<Choices>([]);
    const [error, setError] = useState<string>();
    const [notice, setNotice] = useState<{
        key: number;
        message: string;
        variant: 'success' | 'error';
        title?: string;
        action?: { label: string; href: string };
    }>();

    useEffect(() => {
        if (!open) return;
        function outside(event: PointerEvent) {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        }
        function escape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
                toggle.current?.focus();
            }
        }
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', escape);
        };
    }, [open]);

    function notify(message: string, variant: 'success' | 'error') {
        setNotice((previous) => ({ key: (previous?.key ?? 0) + 1, message, variant }));
    }

    function notifyAdded(setId: string, name: string, alreadyAdded = false) {
        setNotice((previous) => ({
            key: (previous?.key ?? 0) + 1,
            title: alreadyAdded ? 'Signal already in set' : 'Test set updated',
            message: alreadyAdded
                ? `Signal ${signalCode} is already in ${name}.`
                : `Signal ${signalCode} was added to ${name}.`,
            variant: 'success',
            action: { label: 'View', href: `/reviews/sets/${encodeURIComponent(setId)}` },
        }));
    }

    async function add(id: string) {
        setOpen(false);
        const result = await addSignalToOwnedSet(id, signalId);
        if ('error' in result) {
            notify(result.error, 'error');
            return;
        }
        rememberChoice(id);
        notifyAdded(id, result.name, result.alreadyAdded);
    }

    async function run(operation: () => Promise<void>) {
        if (busy.current) return;
        busy.current = true;
        setPending(true);
        try {
            await operation();
        } catch {
            notify('Could not complete the request. Please try again.', 'error');
        } finally {
            busy.current = false;
            setPending(false);
        }
    }

    async function choose(useLast: boolean) {
        await run(async () => {
            const result = await listSignalSetChoices();
            setChoices(result.sets);
            setError(result.error);
            setCanEditPrivate(result.canEditPrivate === true);
            const last = useLast && result.sets.find((set) => set.editable && set.id === readLastChoice());
            if (last && !result.error) {
                await add(last.id);
            } else {
                setOpen(true);
            }
        });
    }

    return (
        <div ref={root} className={styles.root} data-set-menu-open={open}>
            <div className={styles.split}>
                <button type="button" disabled={pending} onClick={() => void choose(true)}>
                    Add to set
                </button>
                <button
                    ref={toggle}
                    type="button"
                    disabled={pending}
                    aria-label="Choose signal set"
                    aria-expanded={open}
                    aria-controls={open ? menuId : undefined}
                    onClick={() => (open ? setOpen(false) : void choose(false))}
                >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                </button>
            </div>
            {open && (
                <div id={menuId} className={styles.menu} role="group" aria-label="Your signal sets">
                    {error ? (
                        <p role="alert">{error}</p>
                    ) : choices.length ? (
                        choices.map((set) => (
                            <button
                                key={set.id}
                                type="button"
                                disabled={!set.editable || pending}
                                title={!set.editable ? 'Requires The High Ground' : undefined}
                                onClick={() => void run(() => add(set.id))}
                            >
                                {set.name}
                            </button>
                        ))
                    ) : (
                        <p>No signal sets yet.</p>
                    )}
                    {!error && (
                        <button
                            type="button"
                            className={styles.createSet}
                            onClick={() => {
                                setOpen(false);
                                setCreating(true);
                            }}
                        >
                            Create set
                        </button>
                    )}
                </div>
            )}
            {creating &&
                createPortal(
                    <CreateSignalSetModal
                        canEditPrivate={canEditPrivate}
                        signalId={signalId}
                        onClose={() => {
                            setCreating(false);
                            toggle.current?.focus();
                        }}
                        onCreated={(set) => {
                            rememberChoice(set.id);
                            setCreating(false);
                            notifyAdded(set.id, set.name);
                            toggle.current?.focus();
                        }}
                    />,
                    document.body,
                )}
            {notice && createPortal(
                <Toast
                    key={notice.key}
                    title={notice.title}
                    message={notice.message}
                    variant={notice.variant}
                    action={notice.action}
                />,
                document.body,
            )}
        </div>
    );
}
