import { PERSISTENT_FILE, POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const mcpJsonExampleSync: Policy = {
    name: POLICY.MCP_CONFIG_SYNC,
    domain: POLICY_DOMAIN.MCP_ENGINEERING,
    description:
        'Requires maintaining a sanitized docs example copy when mcp.json is edited for MCP integration updates.',
    overrides: [POLICY.DOCS_FOLDER_BAN],
    rules: [
        {
            r: `When a task requires editing mcp.json, create or update ${PERSISTENT_FILE.MCP_EXAMPLE} in the same change set.`,
            sr: [
                {
                    r: `Keep ${PERSISTENT_FILE.MCP_EXAMPLE} as a full structural copy of mcp.json.`,
                },
                {
                    r: `Remove or redact access tokens, API keys, secrets, or other credentials in ${PERSISTENT_FILE.MCP_EXAMPLE}.`,
                },
            ],
        },
    ],
    scope: {
        files: ['mcp.json', PERSISTENT_FILE.MCP_EXAMPLE],
    },
};
