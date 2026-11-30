import {
    InstructionSchema,
    PolicyRuleSchema,
    PolicySchema,
    ResponseContract_Schema,
    ServerTelemetryRecordSchema,
    ToolTelemetryRecordSchema,
    ValidationErrorResponseSchema,
    responseStatus_Schema,
} from '@mcp/schemas';
import { ContextType, type McpArchitectureContext } from '@mcp/schemas/instruction';

const NO_DESCRIPTION = 'No description provided.';

const MCP_ARCHITECTURE_CONTENT = [
    { name: 'InstructionSchema', schema: InstructionSchema },
    { name: 'PolicyRuleSchema', schema: PolicyRuleSchema },
    { name: 'PolicySchema', schema: PolicySchema },
    { name: 'ResponseContract_Schema', schema: ResponseContract_Schema },
    { name: 'ServerTelemetryRecordSchema', schema: ServerTelemetryRecordSchema },
    { name: 'ToolTelemetryRecordSchema', schema: ToolTelemetryRecordSchema },
    { name: 'ValidationErrorResponseSchema', schema: ValidationErrorResponseSchema },
    { name: 'responseStatus_Schema', schema: responseStatus_Schema },
].map(({ name, schema }) => ({
    name,
    description: schema.description?.trim() || NO_DESCRIPTION,
}));

export const MCP_ARCHITECTURE_CONTEXT = {
    type: ContextType.MCP_ARCHITECTURE,
    description: 'Short summary of core architectural units that interact with each other in the MCP framework.',
    content: MCP_ARCHITECTURE_CONTENT,
} satisfies McpArchitectureContext;
