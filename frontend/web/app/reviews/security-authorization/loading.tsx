import { ReviewShell } from '../_components/ReviewShell';

export default function SecurityAuthorizationLoading() {
    return (
        <ReviewShell title="Checking the authorization request">
            <p role="status">Loading only the public signal names for this issuance…</p>
        </ReviewShell>
    );
}
