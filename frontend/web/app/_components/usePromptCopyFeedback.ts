'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type PromptCopyStatus = 'idle' | 'copied' | 'failed';

/** Clipboard feedback resets after one second and cleans up its timeout on unmount. */
export function usePromptCopyFeedback() {
    const [status, setStatus] = useState<PromptCopyStatus>('idle');
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearCopyTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    useEffect(() => () => clearCopyTimer(), [clearCopyTimer]);

    const reset = useCallback(() => {
        clearCopyTimer();
        setStatus('idle');
    }, [clearCopyTimer]);

    const copy = useCallback(
        async (prompt: string): Promise<boolean> => {
            clearCopyTimer();
            try {
                await navigator.clipboard.writeText(prompt);
                setStatus('copied');
                timerRef.current = setTimeout(() => {
                    setStatus('idle');
                    timerRef.current = null;
                }, 1000);
                return true;
            } catch {
                setStatus('failed');
                return false;
            }
        },
        [clearCopyTimer],
    );

    return { status, copy, reset };
}
