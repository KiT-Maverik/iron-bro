import { createMcpHandler } from 'mcp-handler';
import { registerRegistrationTools } from '../../../../mcp/registration/registration';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Exactly one anonymous bootstrap contract; no old claim flow or version fallback. */
const handler = createMcpHandler(registerRegistrationTools, {
    serverInfo: { name: 'iron-bro-registration', version: '1.0.0' },
});

/** Both explicit enablement and real shared-edge protection must be configured. */
export const POST = (request: Request) => {
    if (process.env.IRON_BRO_REGISTRATION_ENABLED !== 'true') {
        return Response.json(
            { code: 'REGISTRATION_DISABLED', message: 'Registration is not available' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } },
        );
    }
    if (process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED !== 'true') {
        return Response.json(
            { code: 'REGISTRATION_EDGE_PROTECTION_REQUIRED', message: 'Registration is not available' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } },
        );
    }
    return handler(request);
};
