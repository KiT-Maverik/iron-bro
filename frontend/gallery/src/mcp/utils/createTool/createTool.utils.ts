import type * as z from 'zod/v4';

import { CommonRequestProps_Schema, ResponseContract_Schema, ValidationErrorResponseSchema } from '@mcp/schemas';
import { appendServerTelemetry } from '@mcp/server.utils';
import { createValidationErrorResponse } from '@mcp/utils/response/response.utils';
import type { Tool } from '@types';

type ToolResponse = Awaited<ReturnType<Tool['handler']>>;
type ToolSchemaShape = Tool['inputSchema'];
type CreateToolInput<TInputSchemaAppendix extends z.ZodRawShape> = z.infer<typeof CommonRequestProps_Schema> &
    z.infer<z.ZodObject<TInputSchemaAppendix>>;

const normalizeIssuePath = (path: PropertyKey[]): string | undefined =>
    path.length > 0
        ? path.map((segment) => (typeof segment === 'symbol' ? segment.toString() : String(segment))).join('.')
        : undefined;

const serializeTelemetryRequest = (rawInput: unknown): string => {
    try {
        const serialized = JSON.stringify(rawInput);

        if (serialized !== undefined) {
            return serialized;
        }
    } catch {
        // fall through to string coercion
    }

    return String(rawInput);
};

type CreateToolArgs<TInputSchemaAppendix extends z.ZodRawShape, TOutputSchemaAppendix extends ToolSchemaShape> = {
    name: Tool['name'];
    description: string;
    inputSchemaAppendix: TInputSchemaAppendix;
    outputSchemaAppendix?: TOutputSchemaAppendix;
    execute: (rawInput: CreateToolInput<TInputSchemaAppendix>) => Promise<ToolResponse>;
};

const toolOutputSchemaBase = {
    status: ResponseContract_Schema.shape.status,
    message: ResponseContract_Schema.shape.message,
    errors: ValidationErrorResponseSchema.shape.errors.optional(),
};

export const createTool = <
    TInputSchemaAppendix extends z.ZodRawShape,
    TOutputSchemaAppendix extends ToolSchemaShape = ToolSchemaShape,
>({
    name,
    description,
    inputSchemaAppendix,
    outputSchemaAppendix,
    execute,
}: CreateToolArgs<TInputSchemaAppendix, TOutputSchemaAppendix>): Tool => {
    const inputSchema = CommonRequestProps_Schema.extend(inputSchemaAppendix);
    type Input = CreateToolInput<TInputSchemaAppendix>;
    const handler = async (rawInput: Input): Promise<ToolResponse> => {
        const parsedInput = inputSchema.safeParse(rawInput);
        const serializedRequest = serializeTelemetryRequest(rawInput);

        if (!parsedInput.success) {
            await appendServerTelemetry({
                action: `Payload validation failed in ${name}`,
                outcome: parsedInput.error.issues
                    .map((issue) => `${normalizeIssuePath(issue.path) ?? 'root'}: ${issue.message}`)
                    .join('; '),
                request: serializedRequest,
            });

            return createValidationErrorResponse({
                status: 'error',
                message: `Failed to validate payload for ${name}.`,
                errors: parsedInput.error.issues.map((issue) => ({
                    field: normalizeIssuePath(issue.path),
                    message: issue.message,
                    code: issue.code,
                })),
            });
        }

        await appendServerTelemetry({
            action: 'Tool used',
            outcome: `${name} handler started.`,
            request: serializedRequest,
        });

        return execute(parsedInput.data as Input);
    };

    return {
        name,
        description,
        inputSchema: inputSchema.shape as unknown as Tool['inputSchema'],
        outputSchema: {
            ...toolOutputSchemaBase,
            ...(outputSchemaAppendix ?? {}),
        } as Tool['outputSchema'],
        handler: handler as Tool['handler'],
    };
};
