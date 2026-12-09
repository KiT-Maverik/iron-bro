/** Strict X post URL extraction. Never fetch user-provided URLs or forward tracking parameters. */
const hosts = new Set(['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com']);
export function parseXPostId(raw: string): string {
    if (
        raw.includes('\\') ||
        /[\r\n\t]/.test(raw) ||
        raw.trim() !== raw ||
        /^https:\/\/[^/?#]*:\d+(?:[/?#]|$)/i.test(raw)
    )
        throw new Error('Invalid X link');
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        throw new Error('Invalid X link');
    }
    const match = /^\/[A-Za-z0-9_]{1,15}\/status\/([0-9]{10,20})\/?$/.exec(url.pathname);
    if (
        url.protocol !== 'https:' ||
        !hosts.has(url.hostname.toLowerCase()) ||
        url.username ||
        url.password ||
        url.port ||
        !match
    )
        throw new Error('Invalid X link');
    return match[1];
}
