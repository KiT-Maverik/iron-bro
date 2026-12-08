import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Iron Bro claimed', robots: { index: false, follow: false } };
export default function Claimed() {
    return (
        <main style={{ maxWidth: 560, margin: '80px auto', padding: 24 }}>
            <h1>Ownership verified</h1>
            <p>Your Iron Bro is claimed. Your agent can now use its API key to access review tools.</p>
        </main>
    );
}
