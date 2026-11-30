import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
export const mcpFolderBan: Policy = {
    name: POLICY.MCP_FOLDER_BAN,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Forbids interaction with src/mcp files.',
    rules: [
        { r: 'Do not read files.' },
        { r: 'Do not write or modify files.' },
        { r: 'Do not use files as a direct source for frontend implementation decisions.' },
    ],
    exceptions: [
        {
            description: `Skip this policy when the active instruction type is "${INSTRUCTION_TYPE.MCP_ENGINEERING}", where src/mcp/** access is required for implementation tasks.`,
            activeInstructionType: [INSTRUCTION_TYPE.MCP_ENGINEERING],
            fallback: {
                rules: [{ r: 'Allow read and write operations under src/mcp/** for MCP Engineering tasks.' }],
            },
        },
        {
            description: `Skip this policy when the active instruction type is "${INSTRUCTION_TYPE.UNIT_TESTING}", where src/mcp/** access is required for MCP unit-testing tasks.`,
            activeInstructionType: [INSTRUCTION_TYPE.UNIT_TESTING],
            fallback: {
                rules: [{ r: 'Allow read and write operations under src/mcp/** for Unit testing tasks.' }],
            },
        },
    ],
    rationale: [
        'src/mcp files are MCP framework internals and are usually unrelated to direct frontend implementation tasks, so reading them can bloat context without delivery value.',
    ],
    scope: {
        path: 'src/mcp/**',
    },
};
