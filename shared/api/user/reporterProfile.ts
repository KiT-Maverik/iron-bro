import type { McpApiContext } from '../mcp/client';
import { McpApiError } from '../mcp/client';
import {
    ReporterProfileApi_CreateRequest_Schema,
    ReporterProfileApi_UpdateRequest_Schema,
    ReporterProfileApi_GetResponse_Schema,
    ReporterProfileApi_Response_Schema,
} from '@iron-bro/contracts/api';
import type { ReporterProfileApi_CreateRequest, ReporterProfileApi_UpdateRequest } from '@iron-bro/contracts/api';
import { userRoute } from '../routes/user.routes';

/** Server-only transport: serviceToken MUST NOT be sent to the browser. */
async function requestProfile(ctx: McpApiContext, method: 'GET' | 'POST' | 'PATCH', payload?: unknown) {
    if (!ctx.userId || !ctx.serviceToken || !ctx.baseUrl) {
        throw new McpApiError(503, 'SERVICE_NOT_CONFIGURED', 'Missing verified account context');
    }
    const response = await fetch(new URL(userRoute.reporterProfile, ctx.baseUrl), {
        method,
        cache: 'no-store',
        headers: {
            'content-type': 'application/json',
            'x-ironbro-internal-key': ctx.serviceToken,
            'x-ironbro-user-id': ctx.userId,
        },
        ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        const error = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
        throw new McpApiError(
            response.status,
            typeof error.code === 'string' ? error.code : 'BACKEND_ERROR',
            typeof error.message === 'string' ? error.message : 'Reporter profile request rejected',
        );
    }
    return body;
}
export const getOwnReporterProfile = async (context: McpApiContext) =>
    ReporterProfileApi_GetResponse_Schema.parse(await requestProfile(context, 'GET'));
export const createOwnReporterProfile = async (input: ReporterProfileApi_CreateRequest, context: McpApiContext) =>
    ReporterProfileApi_Response_Schema.parse(
        await requestProfile(context, 'POST', ReporterProfileApi_CreateRequest_Schema.parse(input)),
    );
export const updateOwnReporterProfile = async (input: ReporterProfileApi_UpdateRequest, context: McpApiContext) =>
    ReporterProfileApi_Response_Schema.parse(
        await requestProfile(context, 'PATCH', ReporterProfileApi_UpdateRequest_Schema.parse(input)),
    );
