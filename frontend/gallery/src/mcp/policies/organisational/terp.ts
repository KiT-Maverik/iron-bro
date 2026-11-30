import { POLICY, POLICY_DOMAIN, SF_MASK, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';

export const terp: Policy = {
    name: POLICY.TERP,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description:
        'Defines TERP (Token Efficient Reading Protocol) for summary-first reading of test specs and frontend components.',
    rules: [
        {
            r: `Before opening E2E spec files, run ${mentionTool(TOOL.GET_E2E_SUMMARY)} for the target path.`,
        },
        {
            r: `Before opening unit spec files, run ${mentionTool(TOOL.GET_UNIT_SPEC_SUMMARY)} for the target path.`,
        },
        {
            r: `Before opening frontend component files in src/components/**, run ${mentionTool(TOOL.GET_COMPONENT_SUMMARY)} for the target path.`,
        },
        { r: 'Use file reads only after the relevant summary tool result is reviewed.' },
    ],
    exceptions: [
        {
            description:
                'If summary output is insufficient to continue the task effectively, direct file reading is allowed for the minimum required files.',
            fallback: {
                rules: [
                    { r: 'Read only the smallest required file set.' },
                    { r: 'Continue using summary-first flow for remaining files.' },
                ],
            },
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.E2E_SPEC, SF_MASK.UNIT_SPEC],
    },
    tools: [TOOL.GET_E2E_SUMMARY, TOOL.GET_UNIT_SPEC_SUMMARY, TOOL.GET_COMPONENT_SUMMARY],
};
