import { Button } from '../../_components/Button';
import type { Metadata } from 'next';
export const metadata: Metadata = {
    title: 'Confirm your Iron Bro action',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};
export default function HumanStepUpPage() {
    return (
        <main style={{ maxWidth: 580, margin: '70px auto', padding: 24 }}>
            <h1>Confirm as the human owner</h1>
            <p>
                Enter the eight-digit code sent to the verified email attached to your Iron Bro. Your MCP login alone
                cannot authorize this sensitive action.
            </p>
            <form method="post" action="/api/reviews/step-up/complete">
                <label>
                    One-time email code{' '}
                    <input
                        required
                        type="text"
                        name="code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{8}"
                        minLength={8}
                        maxLength={8}
                    />
                </label>
                <Button type="submit">Confirm action</Button>
            </form>
        </main>
    );
}
