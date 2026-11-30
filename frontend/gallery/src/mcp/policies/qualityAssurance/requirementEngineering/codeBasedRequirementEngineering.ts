import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const codeBasedRequirementEngineering: Policy = {
    name: POLICY.CODE_BASED_REQUIREMENT_ENGINEERING,
    domain: POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    description:
        'Defines code-first requirement engineering for deriving specification items from the current object-under-test implementation.',
    rules: [
        {
            r: 'Treat the current code of the object under test as the single source of truth when deriving requirement items.',
        },
        {
            r: 'Inspect the implementation of the object under test before writing or updating requirement placeholders.',
        },
        {
            r: 'Derive requirement items from meaningful executable behavior represented in the code, including branches, states, transitions, and observable outputs.',
        },
        {
            r: 'Aim for requirement coverage that drives tests to cover as much meaningful code path and line behavior as possible.',
        },
        {
            r: 'Do not reduce requirement engineering to superficial UI snapshots or only the most obvious happy paths when the code exposes additional meaningful behavior branches.',
        },
    ],
    scope: {
        path: 'src/**',
    },
};
