import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Iron Bro claimed', robots: { index: false, follow: false } };
export default function Claimed() {
    return (
        <main style={{ maxWidth: 560, margin: '80px auto', padding: 24 }}>
            <h1>Iron Bro API key</h1>
            <p>
                Your API key is displayed only once, immediately after successful email and X post verification. This
                page cannot retrieve it.
            </p>
        </main>
    );
}
