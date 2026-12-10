import { redirect } from 'next/navigation';

/** Preserve old review workspace URLs while My Reviews is the canonical entry point. */
export default function ReviewWorkspaceRedirect() {
    redirect('/account/reviews');
}
