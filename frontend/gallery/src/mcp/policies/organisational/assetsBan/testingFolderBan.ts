import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const testingFolderBan: Policy = {
    name: POLICY.TESTING_FOLDER_BAN,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Forbids direct interaction with testing files.',
    rules: [{ r: 'Do not read files.' }, { r: 'Do not create, edit, rename, or delete files.' }],
    exceptions: [
        {
            description:
                'If task progress requires information about what tests run or how tests are structured, use summary-first fallback instead of direct test-file reads.',
            fallback: {
                policy: POLICY.TERP,
            },
        },
    ],
    scope: {
        path: 'src/testing/**',
    },
};
