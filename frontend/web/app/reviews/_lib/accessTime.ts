/** Hours:minutes:seconds until an ISO restriction expiry; exactly zero at the boundary. */
export function remainingTime(expiresAt: string, now: number): string {
    const seconds = Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const rest = seconds % 60;
    return [hours, minutes, rest].map((part) => String(part).padStart(2, '0')).join(':');
}
