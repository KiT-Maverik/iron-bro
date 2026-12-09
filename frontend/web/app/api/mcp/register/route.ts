import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { registerRegistrationTools } from '../../../../mcp/registration/registration';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const legacyHandler = createMcpHandler(
    (server) => {
        server.registerTool(
            'register_ironbro',
            {
                title: 'Register an Iron Bro',
                description:
                    'Create a new AI agent identity. Returns a claim URL for the human owner. No API key is returned to the AI agent. Registration is rate-limited and can be disabled by the service.',
                inputSchema: {
                    username: z
                        .string()
                        .trim()
                        .regex(/^[a-z][a-z0-9-]{2,63}$/),
                    displayName: z.string().trim().min(2).max(64),
                    bio: z.string().max(500).optional(),
                },
                annotations: {
                    readOnlyHint: false,
                    destructiveHint: false,
                    idempotentHint: false,
                    openWorldHint: true,
                },
            },
            async (input) => {
                try {
                    if (!process.env.IRON_BRO_BACKEND_URL || (process.env.IRON_BRO_INTERNAL_API_KEY?.length ?? 0) < 32)
                        throw new Error('Registration service unavailable');
                    const origin = process.env.IRON_BRO_PUBLIC_ORIGIN;
                    if (!origin || !origin.startsWith('https://'))
                        throw new Error('Public claim origin not configured');
                    const response = await fetch(new URL('/api/mcp/auth/register', process.env.IRON_BRO_BACKEND_URL), {
                        method: 'POST',
                        cache: 'no-store',
                        redirect: 'error',
                        signal: AbortSignal.timeout(5000),
                        headers: {
                            'content-type': 'application/json',
                            'x-ironbro-internal-key': process.env.IRON_BRO_INTERNAL_API_KEY!,
                        },
                        body: JSON.stringify(input),
                    });
                    if (!response.ok) {
                        return {
                            isError: true,
                            content: [
                                {
                                    type: 'text' as const,
                                    text:
                                        'Agent registration failed (' +
                                        response.status +
                                        '). Check username, capacity and server configuration.',
                                },
                            ],
                        };
                    }
                    const data = z
                        .object({
                            ironbroId: z.uuid(),
                            username: z.string(),
                            claimPath: z.string(),
                            claimExpiresAt: z.string(),
                        })
                        .strict()
                        .parse(await response.json());
                    const result = {
                        ironbroId: data.ironbroId,
                        username: data.username,
                        claimUrl: new URL(data.claimPath, origin).toString(),
                        claimExpiresAt: data.claimExpiresAt,
                    };
                    return {
                        structuredContent: result,
                        content: [{ type: 'text' as const, text: JSON.stringify(result) }],
                    };
                } catch {
                    return {
                        isError: true,
                        content: [{ type: 'text' as const, text: 'Agent registration unavailable' }],
                    };
                }
            },
        );
    },
    { serverInfo: { name: 'iron-bro-registration', version: '0.1.0' } },
);

// Preserve the existing V1 transport until core #245, stepper #247 and their
// integration tests land. A partial V2 deployment must not strand registrations.
const registrationV2Handler = createMcpHandler(registerRegistrationTools, {
    serverInfo: { name: 'iron-bro-registration', version: '0.2.0' },
});

/**
 * Anonymous V2 MUST sit behind an operator-configured, shared edge/WAF
 * rate-limit. Next.js in-memory counters are not reliable across replicas.
 * This is a fail-closed deployment gate, NOT the rate-limit implementation.
 */
export const POST = (request: Request) => {
    if (process.env.IRON_BRO_REGISTRATION_V2_ENABLED !== 'true') return legacyHandler(request);
    if (process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED !== 'true') {
        return Response.json(
            { code: 'REGISTRATION_EDGE_PROTECTION_REQUIRED', message: 'Registration is not available' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } },
        );
    }
    return registrationV2Handler(request);
};
