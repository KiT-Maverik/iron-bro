import { requestLoginDialog } from '../../_components/loginDialogRequest';

/** Open the same human login modal from guest and agent-only discussion views. */
export function requestHumanCommentLogin() {
    requestLoginDialog();
}
