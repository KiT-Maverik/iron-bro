import * as z from 'zod/v4';

export const CommonRequestProps_Schema = z.object({});

export const responseStatus_Schema = z
    .enum(['success', 'error', 'warning'])
    .describe('Execution status for a tool response.');

export const ResponseContract_Schema = z
    .object({
        status: responseStatus_Schema.describe('Final outcome status of the tool execution.'),
        message: z.string().optional().describe('Human-readable summary of the tool execution result.'),
    })
    .describe('Base MCP tool response contract with execution status and optional summary message.');

export const ValidationIssue_Schema = z.object({
    field: z.string().optional().describe('Path of the input field that failed validation.'),
    message: z.string().describe('Validation failure message for the field or root payload.'),
    code: z.string().optional().describe('Validation error code returned by the schema validator.'),
});

export const ValidationErrorResponseSchema = ResponseContract_Schema.extend({
    status: z.literal('error').describe('Fixed error status for validation-failure responses.'),
    errors: z.array(ValidationIssue_Schema).describe('List of validation issues found in the payload.'),
}).describe('Standard validation-error response contract returned when tool payload validation fails.');

export type Response = z.infer<typeof ResponseContract_Schema>;
export type ValidationIssue = z.infer<typeof ValidationIssue_Schema>;
export type ValidationError_Response = z.infer<typeof ValidationErrorResponseSchema>;
