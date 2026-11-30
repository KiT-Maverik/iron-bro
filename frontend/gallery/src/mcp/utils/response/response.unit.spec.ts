import { describe, expect, it } from '@jest/globals';

import { createToolResponse, createValidationErrorResponse } from './response.utils';

describe('response utils', () => {
    it('createToolResponse sets text content to payload.message when present, otherwise payload.status, and mirrors payload in structuredContent', () => {
        const withMessage = createToolResponse({
            status: 'success',
            message: 'Tool completed.',
        });
        const withoutMessage = createToolResponse({
            status: 'warning',
        });

        expect(withMessage.content[0]?.text).toBe('Tool completed.');
        expect(withMessage.structuredContent).toEqual({
            status: 'success',
            message: 'Tool completed.',
        });
        expect(withoutMessage.content[0]?.text).toBe('warning');
        expect(withoutMessage.structuredContent).toEqual({
            status: 'warning',
        });
    });

    it('createValidationErrorResponse sets text content to payload.message or fallback "Validation error" and preserves structuredContent', () => {
        const withMessage = createValidationErrorResponse({
            status: 'error',
            message: 'Payload validation failed.',
            errors: [{ field: 'inputPath', message: 'Required' }],
        });
        const withoutMessage = createValidationErrorResponse({
            status: 'error',
            errors: [{ message: 'Unexpected input' }],
        });

        expect(withMessage.content[0]?.text).toBe('Payload validation failed.');
        expect(withMessage.structuredContent).toEqual({
            status: 'error',
            message: 'Payload validation failed.',
            errors: [{ field: 'inputPath', message: 'Required' }],
        });
        expect(withoutMessage.content[0]?.text).toBe('Validation error');
        expect(withoutMessage.structuredContent).toEqual({
            status: 'error',
            errors: [{ message: 'Unexpected input' }],
        });
    });
});
