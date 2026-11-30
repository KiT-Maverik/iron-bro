import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const mcpGenerators: Policy = {
    name: POLICY.MCP_GENERATORS,
    domain: POLICY_DOMAIN.MCP_ENGINEERING,
    description:
        'Defines how MCP generators are used for debug-oriented documentation and how they must stay aligned with tool outputs.',
    rules: [
        {
            r: 'Generators are debug utilities for instructions, policies, and tool-output views, and they must produce human-readable artifacts only for inspection.',
        },
        {
            r: 'Generators must render only summary blocks and generated context blocks; they do not validate or redefine instruction shapes.',
        },
        {
            r: 'Generators must not be used in production runtime paths; their sole purpose is debug documentation generation.',
        },
        {
            r: 'Each new output-producing generator must be wired into the docs-generate umbrella flow so one command runs the full generation set.',
        },
        {
            r: 'Generator output must mirror instruction/tool block output without adding extra semantics beyond what the tool already returns.',
        },
        {
            r: 'When any generated instruction/context block contract changes, corresponding generators must be updated in the same change set.',
        },
        {
            r: 'Do not introduce index barrels under src/mcp/generators; generators are consumed only via package scripts.',
        },
    ],
    scope: {
        path: 'src/mcp/generators/**',
    },
};
