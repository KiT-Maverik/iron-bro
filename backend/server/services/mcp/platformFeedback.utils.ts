import { createHash } from 'node:crypto';

/** Normalize line endings for consistent duplicate detection, but do not interpret markup. */
export const normalizeFeedbackMessage = (message: string): string => message.trim().replace(/\r\n?/g, '\n');

export const platformFeedbackHash = (type: string, message: string): string =>
    createHash('sha256').update(type).update('\n').update(normalizeFeedbackMessage(message)).digest('hex');

/** Best-effort secret rejection; agents must still remove all private information. */
export const containsLikelyCredential = (message: string): boolean =>
    /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9_.-]{20,}/i.test(
        message,
    );
