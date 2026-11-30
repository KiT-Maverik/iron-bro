import z from 'zod';
import { POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import { PolicySetSchema } from './policy';
import { INSTRUCTION_TYPE } from './instructionType';

export { INSTRUCTION_TYPE } from './instructionType';

export enum INSTRUCTION_DESCRIPTION_ENUM {
    GLOBAL = 'Regulates all activities in the repository. Its policies apply to every task, and every specialized instruction must extend this instruction rather than contradict it.',
    CHRONICLE = 'Regulates AI chronicle activities with rules for summarizing framework evolution meaningfully, and recording the result in repository history.',
    SELF_REFLECT = 'Regulates AI self-reflection activities with telemetry-driven analysis rules to evaluate framework usage quality and report corrective actions.',
    INCIDENT_MANAGEMENT = 'Regulates AI incident-management activities for user-reported framework issues.',
    REQUIREMENT_ENGINEERING = 'Regulates requirementEngineering activities.',
    CONTRACT_TESTING = 'Regulates contractTesting activities with API contract-specific quality rules.',
    E2E_TESTING = 'Regulates end-to-end testing activities.',
    API_DEVELOPMENT = 'Regulates API development activities.',
    MCP_ENGINEERING = 'Regulates MCP engineering activities.',
    FRONTEND_DEVELOPMENT = 'Regulates frontend development activities.',
    FRONTEND_UNIT_TESTING = 'Regulates frontend unitTesting activities under src/components with specific rules.',
    UNIT_TESTING = 'Regulates unitTesting activities with universal unit test structure and coverage rules.',
}

export const INSTRUCTION_DESCRIPTION: Record<INSTRUCTION_TYPE, INSTRUCTION_DESCRIPTION_ENUM> = {
    [INSTRUCTION_TYPE.GLOBAL]: INSTRUCTION_DESCRIPTION_ENUM.GLOBAL,
    [INSTRUCTION_TYPE.CHRONICLE]: INSTRUCTION_DESCRIPTION_ENUM.CHRONICLE,
    [INSTRUCTION_TYPE.SELF_REFLECT]: INSTRUCTION_DESCRIPTION_ENUM.SELF_REFLECT,
    [INSTRUCTION_TYPE.INCIDENT_MANAGEMENT]: INSTRUCTION_DESCRIPTION_ENUM.INCIDENT_MANAGEMENT,
    [INSTRUCTION_TYPE.REQUIREMENT_ENGINEERING]: INSTRUCTION_DESCRIPTION_ENUM.REQUIREMENT_ENGINEERING,
    [INSTRUCTION_TYPE.CONTRACT_TESTING]: INSTRUCTION_DESCRIPTION_ENUM.CONTRACT_TESTING,
    [INSTRUCTION_TYPE.E2E_TESTING]: INSTRUCTION_DESCRIPTION_ENUM.E2E_TESTING,
    [INSTRUCTION_TYPE.API_DEVELOPMENT]: INSTRUCTION_DESCRIPTION_ENUM.API_DEVELOPMENT,
    [INSTRUCTION_TYPE.MCP_ENGINEERING]: INSTRUCTION_DESCRIPTION_ENUM.MCP_ENGINEERING,
    [INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT]: INSTRUCTION_DESCRIPTION_ENUM.FRONTEND_DEVELOPMENT,
    [INSTRUCTION_TYPE.FRONTEND_UNIT_TESTING]: INSTRUCTION_DESCRIPTION_ENUM.FRONTEND_UNIT_TESTING,
    [INSTRUCTION_TYPE.UNIT_TESTING]: INSTRUCTION_DESCRIPTION_ENUM.UNIT_TESTING,
};

export enum ContextType {
    BUSINESS_SCHEMA = 'Business Schema',
    GLOSSARY = 'Glossary',
    MCP_ARCHITECTURE = 'MCP Architecture',
    PHILOSOPHY_OUTLINE = 'Philosophy Outline',
    PHILOSOPHY_FULL = 'Philosophy Full',
    PLAYBOOK = 'Playbook',
    POLICIES_LIST = 'Policies List',
    TELEMETRY_LOGS = 'Telemetry Logs',
    SUFFIX_FILES = 'Suffix Files',
    PROJECT_MAP = 'Project Map',
}

export const ContextSchema = z
    .object({
        type: z.enum(ContextType).describe('Structured context type used by the instruction.'),
        description: z.string().min(1).describe('Short explanation of why this context is provided.'),
    })
    .describe('Structured knowledge context attached to an instruction.');

export type Context = z.infer<typeof ContextSchema>;

export const BusinessSchemaContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.BUSINESS_SCHEMA),
    content: z.record(z.string(), z.string()).describe('Business schema content where each key and value is a string.'),
}).describe('Context payload for business schema knowledge.');

export type BusinessSchemaContext = z.infer<typeof BusinessSchemaContextSchema>;

export const GlossaryContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.GLOSSARY),
    content: z.record(z.string(), z.string()).describe('Glossary terms and definitions.'),
}).describe('Context payload for glossary knowledge.');

export type GlossaryContext = z.infer<typeof GlossaryContextSchema>;

export const PhilosophyOutlineContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.PHILOSOPHY_OUTLINE),
    content: z.string().describe('Short summary of the framework philosophy.'),
}).describe('Context payload for compact framework philosophy guidance.');

export type PhilosophyOutlineContext = z.infer<typeof PhilosophyOutlineContextSchema>;

export const PhilosophyFullContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.PHILOSOPHY_FULL),
    content: z.string().describe('Raw full textual content of the framework philosophy document.'),
}).describe('Context payload for full framework philosophy guidance.');

export type PhilosophyFullContext = z.infer<typeof PhilosophyFullContextSchema>;

export const McpArchitectureSchemaSummarySchema = z.object({
    name: z.string().describe('Stable schema export name from src/mcp/schemas.'),
    description: z.string().describe('Short purpose summary for the schema. It is required.'),
});

export const McpArchitectureContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.MCP_ARCHITECTURE),
    content: z
        .array(McpArchitectureSchemaSummarySchema)
        .describe('Short summaries for key MCP schemas that interact in the framework.'),
}).describe('Context payload for MCP architecture key-schema summaries.');

export type McpArchitectureContext = z.infer<typeof McpArchitectureContextSchema>;

export const TelemetryLogItemSchema = z
    .object({
        path: z.string().describe('Repository-relative path to one telemetry log file.'),
        content: z.string().describe('Raw content of the telemetry log file.'),
    })
    .describe('One telemetry log file entry.');

export type TelemetryLogItem = z.infer<typeof TelemetryLogItemSchema>;

export const TelemetryLogsContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.TELEMETRY_LOGS),
    content: z.array(TelemetryLogItemSchema).describe('Telemetry log entries as path-content pairs.'),
}).describe('Context payload for AI telemetry log files.');

export type TelemetryLogsContext = z.infer<typeof TelemetryLogsContextSchema>;

export const PlaybookContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.PLAYBOOK),
    content: z
        .record(z.string(), z.string())
        .describe('Map where key is instruction type and value is the activity description.'),
}).describe('Context payload for standardized instruction playbook knowledge.');

export type PlaybookContext = z.infer<typeof PlaybookContextSchema>;

export const PoliciesListDomainItemSchema = z
    .object({
        domain: z.enum(POLICY_DOMAIN).describe('Policy domain name.'),
        domainDescription: z.string().describe('Human-readable description for the policy domain.'),
        policies: z.array(z.string()).describe('List of policy names that belong to the domain.'),
    })
    .describe('One grouped policies block for a domain.');

export type PoliciesListDomainItem = z.infer<typeof PoliciesListDomainItemSchema>;

export const PoliciesListContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.POLICIES_LIST),
    content: z.array(PoliciesListDomainItemSchema),
}).describe('Context payload for policy list knowledge.');

export type PoliciesListContext = z.infer<typeof PoliciesListContextSchema>;

export const SuffixFileItemSchema = z
    .object({
        mask: z.enum(SF_MASK).describe('Suffix-file mask pattern.'),
        description: z.string().describe('Human-readable suffix-file description.'),
    })
    .describe('One suffix-file metadata item.');

export type SuffixFileItem = z.infer<typeof SuffixFileItemSchema>;

export const SuffixFilesContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.SUFFIX_FILES),
    content: z.record(z.string(), SuffixFileItemSchema).describe('Suffix-file metadata map keyed by stable item name.'),
}).describe('Context payload for suffix-files reference knowledge.');

export type SuffixFilesContext = z.infer<typeof SuffixFilesContextSchema>;

export const ProjectMapContextSchema = ContextSchema.extend({
    type: z.literal(ContextType.PROJECT_MAP),
    content: z.string().describe('Raw textual content of the project map document.'),
}).describe('Context payload for project map reference knowledge.');

export type ProjectMapContext = z.infer<typeof ProjectMapContextSchema>;

export const InstructionContextSchema = z.discriminatedUnion('type', [
    BusinessSchemaContextSchema,
    GlossaryContextSchema,
    McpArchitectureContextSchema,
    PhilosophyOutlineContextSchema,
    PhilosophyFullContextSchema,
    PlaybookContextSchema,
    PoliciesListContextSchema,
    TelemetryLogsContextSchema,
    SuffixFilesContextSchema,
    ProjectMapContextSchema,
]);

export type InstructionContext = z.infer<typeof InstructionContextSchema>;

export const InstructionSchema = z
    .object({
        name: z.nativeEnum(INSTRUCTION_TYPE).describe('Instruction display name.'),
        description: z
            .nativeEnum(INSTRUCTION_DESCRIPTION_ENUM)
            .describe('Short explanation of which repository activities this instruction regulates.'),
        policySet: PolicySetSchema,
        contexts: z.array(InstructionContextSchema).optional(),
    })
    .describe('Instruction model that combines context with a grouped policy set.');

export type Instruction = z.infer<typeof InstructionSchema>;
