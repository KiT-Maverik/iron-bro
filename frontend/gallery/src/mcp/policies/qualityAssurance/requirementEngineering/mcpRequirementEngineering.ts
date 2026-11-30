import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const mcpRequirementEngineering: Policy = {
    name: POLICY.MCP_REQUIREMENT_ENGINEERING,
    domain: POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    description: 'Defines requirement structure for MCP server.',
    rules: [
        {
            r: 'Requirement coverage for MCP must include all three domains: tools, utils, and generators.',
        },
        {
            r: 'Global MCP server behavior invariants must be covered in src/mcp/server.unit.spec.ts and kept centralized in that root server spec.',
        },
        { r: 'Use top-level describe block named MCP.' },
        {
            r: 'Inside MCP, use second-level describe block named by domain: tools, utils, or generators.',
        },
        {
            r: 'Inside tools domain describe, use object-under-test describe names from TOOL enum values (for example, describe(TOOL.GET_LOGS)) instead of hardcoded string literals.',
        },
        {
            r: 'Inside utils domain describe, use describe block named after the utility object under test.',
        },
        {
            r: 'Inside generators domain describe, use describe block named after the generator object under test.',
        },
        { r: 'Keep requirement tests inside the object-under-test describe block.' },
        {
            r: 'When helper behavior or supporting mechanisms must be tested, add dedicated nested describe blocks inside the object-under-test describe block.',
        },
    ],
    scope: {
        path: 'src/mcp/**',
        sf: [SF_MASK.UNIT_SPEC],
    },
};
