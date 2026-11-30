import z from 'zod';
import { POLICY, POLICY_DOMAIN, SF_MASK, TOOL } from '@mcp/constants';
import { INSTRUCTION_TYPE } from './instructionType';

export const PolicyScopeSchema = z
    .object({
        path: z
            .string()
            .optional()
            .describe('Path pattern for files this policy applies to (all files under this path).'),
        files: z.array(z.string()).optional().describe('Individual file names this policy explicitly targets.'),
        sf: z.array(z.enum(SF_MASK)).optional().describe('Suffix-file masks this policy applies to.'),
    })
    .describe('Scope that defines where the policy is applied.');

export interface PolicyRule {
    r: string;
    sr?: PolicyRule[];
}

export const PolicyRuleSchema: z.ZodType<PolicyRule> = z
    .object({
        r: z.string().min(1).describe('Base rule statement that is mandatory to follow.'),
        sr: z
            .array(z.lazy(() => PolicyRuleSchema))
            .optional()
            .describe('Optional sub-rules that clarify or extend the base rule r.'),
    })
    .describe('One policy rule object with base rule r and optional recursive sub-rules sr.');

export const PolicyExceptionFallbackSchema = z
    .object({
        rules: z
            .array(PolicyRuleSchema)
            .optional()
            .describe('Optional fallback rules to apply when exception is triggered.'),
        policy: z.enum(POLICY).optional().describe('Optional fallback policy to apply when exception is triggered.'),
    })
    .refine((value) => Boolean(value.rules?.length) || Boolean(value.policy), {
        message: 'Exception fallback must define rules and/or fallbackPolicy.',
    })
    .describe('Fallback behavior to apply when exception condition is triggered.');

export const PolicyExceptionSchema = z
    .object({
        description: z.string().describe('Short explanation of when this exception applies.'),
        fallback: PolicyExceptionFallbackSchema,
        activeInstructionType: z
            .array(z.enum(INSTRUCTION_TYPE))
            .optional()
            .describe('Optional instruction type that activates this exception.'),
    })
    .describe('One explicit exception condition for a policy.');

export const PolicySchema = z
    .object({
        name: z.enum(POLICY).describe('Unique policy name.'),
        domain: z.enum(POLICY_DOMAIN).describe('Policy domain category.'),
        description: z.string().describe('Short policy purpose.'),
        rules: z.array(PolicyRuleSchema).describe('List of mandatory policy rules.'),
        rationale: z
            .array(z.string())
            .optional()
            .describe('Optional short motivation points that explain why this policy exists.'),
        exceptions: z
            .array(PolicyExceptionSchema)
            .optional()
            .describe('Optional explicit exception conditions for this policy.'),
        overrides: z
            .array(z.enum(POLICY))
            .optional()
            .describe('Optional policies that this policy overrides when both apply.'),
        scope: PolicyScopeSchema,
        tools: z.array(z.enum(TOOL)).optional().describe('Optional tools covered by this policy.'),
    })
    .describe('Compact machine-readable policy definition used for prompt generation.');

export type Policy = z.infer<typeof PolicySchema>;

const PolicySetByDomainSchema = z.object({
    [POLICY_DOMAIN.AI]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.ORGANIZATIONAL]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.MCP_ENGINEERING]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.API_DEVELOPMENT]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.FRONTEND_DEVELOPMENT]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.FRONTEND_TESTING]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.QUALITY_CONSTITUTION]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.REQUIREMENT_ENGINEERING]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.CONTRACT_TESTING]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.E2E_TESTING]: z.array(PolicySchema).optional(),
    [POLICY_DOMAIN.UNIT_TESTING]: z.array(PolicySchema).optional(),
});

export const PolicySetSchema = z
    .object(PolicySetByDomainSchema.shape)
    .strict()
    .describe('Policies grouped by policy domain.');

export type PolicySet = z.infer<typeof PolicySetSchema>;
