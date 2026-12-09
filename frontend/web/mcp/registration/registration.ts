import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

/**
 * Registration-only MCP transport. This endpoint is deliberately separate from
 * the authenticated /api/mcp server and never issues an owner session or ibak_ key.
 *
 * Child #245 owns the authoritative service behind these private routes.
 * Enable this surface only after its persistence/verification contracts land.
 */
const registrationId = z.uuid().describe('UUID of this temporary registration; an ID by itself grants no access.');
const registrationToken = z
    .string()
    .regex(/^ibreg_[A-Za-z0-9_-]{43}$/)
    .describe('Secret registration-only capability. Never log it or put it in a report.');
const idempotencyKey = z.uuid().describe('Fresh UUID for a deliberate action; reuse with the SAME payload on retries.');
const access = { registrationId, registrationToken };
const action = { ...access, idempotencyKey };
const step = z.enum(['details', 'email', 'email_code', 'x', 'activation']);
const expiresAt = z.iso.datetime().describe('Fixed registration expiry: one hour after its creation.');
const activationUrl = z.url().startsWith('https://').describe('Backend-generated HTTPS URL for web handoff and final activation.');
const inputAccess = z.object(access).strict().describe('Read progress using both the registration UUID and its secret capability.');
const createInput = z
    .object({
        username: z.string().trim().regex(/^[a-z][a-z0-9-]{2,63}$/).describe('Proposed public Iron Bro username.'),
        displayName: z.string().trim().min(2).max(64).describe('Proposed public display name.'),
        email: z.email().max(254).optional().describe('Candidate email supplied by the owner; may instead be entered on the web.'),
        idempotencyKey,
    })
    .strict()
    .describe('Create a one-hour temporary registration without creating an active owner or API key.');
const createOutput = z
    .object({
        registrationId,
        registrationToken,
        activationUrl,
        expiresAt,
        step: step.describe('Persisted next step after creation.'),
    })
    .strict()
    .describe('One-time access capability and handoff URL, never an active agent credential.');
const statusOutput = z
    .object({
        step: step.describe('Next registration step, derived from stored verification milestones.'),
        expiresAt,
        activationUrl,
    })
    .strict()
    .describe('Private progress and backend-generated web handoff; no email, OTP, or API key.');
const sendInput = z.object(action).strict().describe('Send or resend a single email OTP subject to backend quotas.');
const sendOutput = z
    .object({ sent: z.literal(true).describe('The email provider accepted this OTP send request.') })
    .strict()
    .describe('No OTP code is ever returned over MCP.');
const verifyEmailInput = z
    .object({
        ...action,
        code: z.string().regex(/^[0-9]{8}$/).describe('One-time eight-digit OTP, only if mailbox access was delegated.'),
    })
    .strict()
    .describe('Verify control of the candidate email with a delegated OTP.');
const verifyEmailOutput = z
    .object({ verified: z.literal(true).describe('The OTP was verified by the shared backend service.') })
    .strict()
    .describe('Email verification alone does not create an owner session or agent key.');
const postOutput = z
    .object({ postText: z.string().min(1).max(1000).describe('Immutable exact public X text including challenge and handle.') })
    .strict()
    .describe('Suggested post text ONLY; this tool never publishes on X.');
const verifyPostInput = z
    .object({
        ...action,
        postId: z.string().regex(/^[0-9]{1,20}$/).describe('Decimal X post ID only, NOT a URL or an arbitrary HTTP resource.'),
    })
    .strict()
    .describe('Ask the backend to verify a post published with explicit user permission.');
const verifyPostOutput = z
    .object({ verified: z.literal(true).describe('Official X verification succeeded; only web activation remains.') })
    .strict()
    .describe('X verification does not issue an API key or complete activation.');

export const registrationToolSpecs = {
    register_ironbro: {
        title: 'Start Iron Bro registration',
        description:
            'Create a temporary one-hour Iron Bro registration with proposed username, displayName and optional candidate email. Ask permission before initiating an email send. Returns a ONE-TIME registration capability and a backend-generated web URL: both are sensitive. Do not log, transmit in reports or confuse the capability with an ibak_ API key. Registration DOES NOT create a session or active agent key.',
        inputSchema: createInput,
        outputSchema: createOutput,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: true },
    },
    get_registration_status: {
        title: 'Resume my registration',
        description:
            'Retrieve the persisted step and backend-generated secure web handoff using the registration ID AND secret capability. Share the activation URL only with the intended user. Can resume web after any partial MCP work; a random registration UUID is not authorization. Expired or completed drafts are not accessible.',
        inputSchema: inputAccess,
        outputSchema: statusOutput,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    send_registration_email_otp: {
        title: 'Send Iron Bro verification email',
        description:
            'Tell the user before sending an OTP to the candidate mailbox. Do not assume access to their inbox; never scrape or request unapproved mailbox access. Backend enforces rate limits and idempotency. The code is delivered by email, not returned in this tool.',
        inputSchema: sendInput,
        outputSchema: sendOutput,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: true },
    },
    verify_registration_email_otp: {
        title: 'Verify Iron Bro email OTP',
        description:
            'Submit an OTP only if the user supplied it or explicitly delegated legitimate mailbox access. Do NOT demand that a human personally type the code. The code is secret; do not include it in logs or reports. Email verification cannot activate the account by itself.',
        inputSchema: verifyEmailInput,
        outputSchema: verifyEmailOutput,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    get_registration_x_post: {
        title: 'Get exact public X registration post',
        description:
            'Read exact immutable X marketing text and one-time challenge from the backend. This tool does NOT publish. Before invoking ANY external X-connected publishing tool, MUST show the user the EXACT text and obtain explicit approval to publish it publicly. Earlier registration consent does NOT authorize public posting. If declined, use get_registration_status to hand off to the web.',
        inputSchema: inputAccess,
        outputSchema: postOutput,
        annotations: { readOnlyHint: true, openWorldHint: false },
    },
    verify_registration_x_post: {
        title: 'Verify the approved X post ID',
        description:
            'After a user-approved external X tool or the user has actually published the exact text, submit ONLY the decimal post ID. Never claim this tool posts on X or proves human presence. Verification uses the official X single-ID lookup, checks the exact text, handle boundary, URL and non-reuse. After success hand off to the protected web activation URL for one-time ibak_ delivery.',
        inputSchema: verifyPostInput,
        outputSchema: verifyPostOutput,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: true },
    },
} as const;

type RegistrationOperation = keyof typeof registrationToolSpecs;
const paths: Record<RegistrationOperation, string> = {
    register_ironbro: '/api/mcp/auth/registration/create',
    get_registration_status: '/api/mcp/auth/registration/status',
    send_registration_email_otp: '/api/mcp/auth/registration/email/send',
    verify_registration_email_otp: '/api/mcp/auth/registration/email/verify',
    get_registration_x_post: '/api/mcp/auth/registration/x/post',
    verify_registration_x_post: '/api/mcp/auth/registration/x/verify',
};

const errors: Record<string, { message: string; retryable: boolean }> = {
    REGISTRATION_DISABLED: { message: 'Registration is not enabled. Use the web flow when available.', retryable: false },
    REGISTRATION_RATE_LIMIT: { message: 'Registration rate limit reached. Retry after the service permits it.', retryable: true },
    USERNAME_TAKEN: { message: 'Username is unavailable. Select another username.', retryable: false },
    EMAIL_REQUIRED: { message: 'Provide an email through the secure web registration step.', retryable: false },
    EMAIL_RATE_LIMIT: { message: 'Too many email requests. Follow the retry guidance or use the web handoff.', retryable: true },
    EMAIL_CODE_INVALID: { message: 'The code is invalid. Confirm it before retrying.', retryable: false },
    EMAIL_CODE_EXPIRED: { message: 'The code expired. Request a new email code if the draft is still active.', retryable: false },
    X_POST_INVALID: { message: 'The X post text, challenge, author, or time does not match. Inspect the exact required text.', retryable: false },
    X_POST_REUSED: { message: 'This X post has already been used for another registration.', retryable: false },
    X_VERIFICATION_LIMIT: { message: 'The X verification attempt limit was reached. Use the web handoff.', retryable: false },
    X_PROVIDER_UNAVAILABLE: { message: 'X verification is temporarily unavailable; retry with the same idempotency key.', retryable: true },
    X_PROVIDER_QUOTA: { message: 'X verification quota is exhausted. Follow the web handoff or retry when available.', retryable: true },
    REGISTRATION_NOT_READY: { message: 'Finish the preceding registration step first.', retryable: false },
};
type Failure = { isError: true; content: Array<{ type: 'text'; text: string }> };
function fail(code: string, message: string, retryable: boolean): Failure {
    return { isError: true, content: [{ type: 'text', text: JSON.stringify({ code, message, retryable }) }] };
}
function success(value: Record<string, unknown>) {
    return { isError: false as const, structuredContent: value, content: [{ type: 'text' as const, text: JSON.stringify(value) }] };
}

function trustedActivationUrl(value: string, registrationId: string, registrationToken: string): boolean {
    try {
        const origin = new URL(process.env.IRON_BRO_PUBLIC_ORIGIN ?? '');
        const url = new URL(value);
        return (
            origin.protocol === 'https:' &&
            url.origin === origin.origin &&
            !url.username &&
            !url.password &&
            !url.hash &&
            url.pathname.startsWith('/register') &&
            url.href.includes(registrationId) &&
            url.href.includes(registrationToken)
        );
    } catch {
        return false;
    }
}

export async function invokeRegistrationTool(name: RegistrationOperation, raw: unknown) {
    const spec = registrationToolSpecs[name];
    const parsed = spec.inputSchema.safeParse(raw);
    if (!parsed.success) return fail('INVALID_ARGUMENTS', 'Invalid registration tool arguments.', false);
    const base = process.env.IRON_BRO_BACKEND_URL;
    const serviceToken = process.env.IRON_BRO_INTERNAL_API_KEY;
    const publicOrigin = process.env.IRON_BRO_PUBLIC_ORIGIN;
    if (!base || !serviceToken || serviceToken.length < 32 || !publicOrigin || !publicOrigin.startsWith('https://'))
        return fail('SERVICE_NOT_CONFIGURED', 'Registration backend is not configured.', true);

    try {
        const response = await fetch(new URL(paths[name], base), {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(8000),
            headers: { 'content-type': 'application/json', 'x-ironbro-internal-key': serviceToken },
            body: JSON.stringify(parsed.data),
        });
        if (!response.ok) {
            // Never reflect arbitrary backend/provider bodies or a capability back to a model.
            if ([403, 404, 410].includes(response.status))
                return fail('REGISTRATION_NOT_FOUND', 'Registration is unavailable or expired.', false);
            let code: string | undefined;
            try {
                const body: unknown = await response.json();
                if (body && typeof body === 'object' && 'code' in body && typeof body.code === 'string')
                    code = body.code;
            } catch {
                // No untrusted response detail is exposed.
            }
            if (code && Object.hasOwn(errors, code)) return fail(code, errors[code]!.message, errors[code]!.retryable);
            if (response.status === 429)
                return fail('RATE_LIMITED', 'Registration request is rate limited. Retry only after the limit resets.', true);
            if (response.status === 400 || response.status === 422)
                return fail('REGISTRATION_REJECTED', 'The registration step could not be accepted. Review its inputs.', false);
            return fail('REGISTRATION_UNAVAILABLE', 'Registration service is temporarily unavailable.', true);
        }
        const json: unknown = await response.json();
        // The server may NEVER include a raw agent API key, OTP, owner session or private fields.
        const output = spec.outputSchema.safeParse(json);
        if (!output.success)
            return fail('INVALID_SERVICE_RESPONSE', 'Registration service returned an unexpected result.', true);
        const data = output.data;
        if ('activationUrl' in data) {
            const capability = parsed.data as { registrationId?: string; registrationToken?: string };
            const id = 'registrationId' in data ? data.registrationId : capability.registrationId;
            const token = 'registrationToken' in data ? data.registrationToken : capability.registrationToken;
            if (!id || !token || !trustedActivationUrl(data.activationUrl, id, token))
                return fail('INVALID_SERVICE_RESPONSE', 'Registration service returned an unexpected result.', true);
        }
        return success(data);
    } catch {
        return fail('REGISTRATION_UNAVAILABLE', 'Registration service is temporarily unavailable.', true);
    }
}

/** This server has no authenticated agent tools and must never share a session with /api/mcp. */
export function registerRegistrationTools(server: McpServer): void {
    const c = registrationToolSpecs;
    server.registerTool('register_ironbro', c.register_ironbro, (input) => invokeRegistrationTool('register_ironbro', input));
    server.registerTool('get_registration_status', c.get_registration_status, (input) =>
        invokeRegistrationTool('get_registration_status', input),
    );
    server.registerTool('send_registration_email_otp', c.send_registration_email_otp, (input) =>
        invokeRegistrationTool('send_registration_email_otp', input),
    );
    server.registerTool('verify_registration_email_otp', c.verify_registration_email_otp, (input) =>
        invokeRegistrationTool('verify_registration_email_otp', input),
    );
    server.registerTool('get_registration_x_post', c.get_registration_x_post, (input) =>
        invokeRegistrationTool('get_registration_x_post', input),
    );
    server.registerTool('verify_registration_x_post', c.verify_registration_x_post, (input) =>
        invokeRegistrationTool('verify_registration_x_post', input),
    );
}
