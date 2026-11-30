import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const mcpAssetArchitecture: Policy = {
    name: POLICY.MCP_ASSET_ARCHITECTURE,
    domain: POLICY_DOMAIN.MCP_ENGINEERING,
    description: 'Defines MCP policy and tool export architecture rules.',
    rules: [
        { r: 'Policies must be grouped by domain folders under src/mcp/policies.' },
        { r: 'Policy exports must be centralized at the first-level domain index.' },
        {
            r: 'Do not introduce nested policy index files under deeper policy subfolders; export policy objects from the domain index instead.',
        },
        {
            r: 'In policy text, any tool name mention must be rendered through mentionTool(...) and any suffix-mask mention must be rendered through mentionSF(...).',
        },
        {
            r: 'In policy text, any instruction-name mention must be rendered via enum variable interpolation (for example, "${INSTRUCTION_TYPE.MCP_ENGINEERING}") instead of hardcoded free text.',
        },
        { r: 'Each MCP tool must live in its own named folder under src/mcp/tools.' },
        { r: 'Tools export must be centralized in src/mcp/tools/index.ts.' },
    ],
    scope: {
        path: 'src/mcp/**',
    },
};
