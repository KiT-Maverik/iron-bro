/**
 * Shared client-side request to open the existing site-header login dialog.
 * Keeps sign-in CTAs on detail pages independent of header DOM structure.
 */
export const OPEN_LOGIN_DIALOG = 'ironbro:open-login-dialog';

/** Call from a user click; the header restores focus to the invoking control. */
export function requestLoginDialog() {
    window.dispatchEvent(new Event(OPEN_LOGIN_DIALOG));
}
