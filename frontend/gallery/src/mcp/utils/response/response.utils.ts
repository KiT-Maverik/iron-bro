import type { Response, ValidationError_Response } from '@mcp/schemas/contracts';

export const createToolResponse = (payload: Response) => ({
    content: [
        {
            type: 'text' as const,
            text: payload.message ?? payload.status,
        },
    ],
    structuredContent: payload,
});

export const createValidationErrorResponse = (payload: ValidationError_Response) => ({
    content: [
        {
            type: 'text' as const,
            text: payload.message ?? 'Validation error',
        },
    ],
    structuredContent: payload,
});
