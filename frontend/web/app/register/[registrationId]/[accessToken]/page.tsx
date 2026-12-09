import Link from 'next/link';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { RegistrationStepper } from './RegistrationStepper';
import {
    registrationAccess,
    registrationBackend,
    registrationStatus,
    proofCookieName,
    registrationProof,
} from '../../../api/registration/_lib/registration';
import styles from '../../registration.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Verify your Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};
export default async function ContinuationPage({
    params,
}: {
    params: Promise<{ registrationId: string; accessToken: string }>;
}) {
    const access = registrationAccess.safeParse(await params);
    if (!access.success) notFound();
    const { registrationId, accessToken } = access.data;
    const maybeProof = (await cookies()).get(proofCookieName(registrationId))?.value;
    const proof = maybeProof && registrationProof.safeParse(maybeProof).success ? maybeProof : undefined;
    let response: Response;
    try {
        response = await registrationBackend('status', { registrationId, accessToken, ...(proof ? { proof } : {}) });
    } catch {
        return (
            <main className={styles.page}>
                <div className={styles.panel} role="alert">
                    <h1>Registration temporarily unavailable</h1>
                    <p>Refresh the page to try again. Your registration still expires at its original time.</p>
                </div>
            </main>
        );
    }
    if (response.status === 404 && proof) {
        // Normal status must conceal completed drafts. Only a still-sealed
        // activation with this registration's OTP proof may reopen recovery.
        try {
            response = await registrationBackend('recovery/status', { registrationId, accessToken, proof });
        } catch {
            return (
                <main className={styles.page}>
                    <div className={styles.panel} role="alert">
                        <h1>Registration temporarily unavailable</h1>
                        <p>Refresh the page to retry secure key recovery.</p>
                    </div>
                </main>
            );
        }
    }
    if (response.status === 404) notFound();
    if (!response.ok)
        return (
            <main className={styles.page}>
                <div className={styles.panel} role="alert">
                    <h1>Registration temporarily unavailable</h1>
                    <p>We could not load your registration. Try again later.</p>
                </div>
            </main>
        );
    const parsed = registrationStatus.safeParse(await response.json().catch(() => null));
    if (!parsed.success) notFound();
    return (
        <main className={styles.page}>
            <Link href="/" className={styles.brand}>
                IRON BRO
            </Link>
            <div className={styles.panel}>
                <RegistrationStepper access={access.data} initialStatus={parsed.data} />
            </div>
        </main>
    );
}
