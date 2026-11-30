import { useCallback, useEffect, useRef, useState } from 'react';

type UseCopyToClipboardOptions = {
    resetAfterMs?: number;
};

type UseCopyToClipboardResult = {
    copiedText: string | null;
    copy: (text: string) => Promise<boolean>;
    error: string | null;
    isCopied: boolean;
    reset: () => void;
};

const DEFAULT_RESET_AFTER_MS = 2000;

const copyTextWithFallback = (text: string) => {
    if (typeof document === 'undefined') {
        return false;
    }

    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.setAttribute('readonly', 'true');
    textArea.style.left = '-9999px';
    textArea.style.position = 'fixed';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        return document.execCommand('copy');
    } catch {
        return false;
    } finally {
        document.body.removeChild(textArea);
    }
};

export const useCopyToClipboard = (options: UseCopyToClipboardOptions = {}): UseCopyToClipboardResult => {
    const { resetAfterMs = DEFAULT_RESET_AFTER_MS } = options;
    const [copiedText, setCopiedText] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const timeoutRef = useRef<number | null>(null);

    const reset = useCallback(() => {
        setCopiedText(null);
        setError(null);

        if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const copy = useCallback(
        async (text: string) => {
            if (!text) {
                setCopiedText(null);
                setError('Nothing to copy');
                return false;
            }

            if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }

            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(text);
                } else {
                    const isCopiedByFallback = copyTextWithFallback(text);

                    if (!isCopiedByFallback) {
                        throw new Error('Clipboard API is unavailable');
                    }
                }

                setCopiedText(text);
                setError(null);

                if (resetAfterMs > 0) {
                    timeoutRef.current = window.setTimeout(() => {
                        setCopiedText(null);
                        timeoutRef.current = null;
                    }, resetAfterMs);
                }

                return true;
            } catch (copyError: unknown) {
                setCopiedText(null);
                setError(copyError instanceof Error ? copyError.message : String(copyError));
                return false;
            }
        },
        [resetAfterMs],
    );

    useEffect(() => {
        return () => {
            if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return {
        copiedText,
        copy,
        error,
        isCopied: copiedText !== null,
        reset,
    };
};
