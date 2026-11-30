import { POLICY, POLICY_DOMAIN, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';
export const instructionPreflight: Policy = {
    name: POLICY.INSTRUCTION_PREFLIGHT,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Requires instruction preflight before starting a task.',
    rules: [
        { r: 'Before starting any work, determine the activity type using Playbook context.' },
        {
            r: `Before starting any work, call ${mentionTool(TOOL.GET_INSTRUCTION)} for the selected activity type.`,
        },
        { r: 'Apply the fetched instruction as active constraints for the task.' },
    ],
    exceptions: [
        {
            description:
                'This policy may be skipped only when the required instruction for the current activity is already present in active context.',
            fallback: {
                rules: [
                    { r: 'Verify the in-context instruction matches the selected activity type.' },
                    {
                        r: `Call ${mentionTool(TOOL.GET_INSTRUCTION)} again only when activity type changes or when a new session/reset is explicitly requested.`,
                    },
                ],
            },
        },
    ],
    scope: {
        path: 'src/**',
    },
    tools: [TOOL.GET_INSTRUCTION],
};
