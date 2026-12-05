/**
 * Donation checkout is intentionally optional until the project owner
 * configures an approved external payment destination.
 * Never invent a provider or silently forward visitors to an unsafe URL.
 */
export function getDonationUrl(env: Partial<Pick<NodeJS.ProcessEnv, 'DONATE_URL'>> = process.env): string | null {
    const configured = env.DONATE_URL?.trim();
    if (!configured) return null;

    try {
        const url = new URL(configured);
        if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
        return url.toString();
    } catch {
        return null;
    }
}
