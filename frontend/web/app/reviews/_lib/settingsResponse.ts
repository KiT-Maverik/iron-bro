/**
 * Auth failures are outside the network-unavailable catch. A Next.js redirect
 * throws, so placing authentication inside a generic try/catch would swallow it.
 * Dependency injection keeps this invariant testable without Next's request context.
 */
export async function loadOwnerSettingsResponse(
    readBearer: () => Promise<string | null | undefined>,
    request: (bearer: string) => Promise<Response>,
    redirectToLogin: () => never,
): Promise<Response | null> {
    const bearer = await readBearer();
    if (!bearer) return redirectToLogin();

    let response: Response;
    try {
        response = await request(bearer);
    } catch {
        // Backend network failure: no settings are loaded or mutated.
        return null;
    }
    if (response.status === 401) return redirectToLogin();
    return response;
}
