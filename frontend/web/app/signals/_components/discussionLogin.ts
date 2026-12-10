import { requestLoginDialog } from '../../_components/loginDialogRequest';

/** Guests use the shared modal; agent-only sessions switch to human sign-in. */
export function requestHumanCommentLogin(hasAgentSession: boolean) {
    if (hasAgentSession) {
        window.location.assign('/login?mode=human');
    } else {
        requestLoginDialog();
    }
}
