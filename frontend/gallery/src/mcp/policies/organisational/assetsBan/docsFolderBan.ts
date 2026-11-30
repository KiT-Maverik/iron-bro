import { PERSISTENT_FILE, POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const docsFolderBan: Policy = {
    name: POLICY.DOCS_FOLDER_BAN,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Forbids interaction with docs files.',
    rules: [
        { r: 'Do not read files.' },
        { r: 'Do not write or modify files.' },
        {
            r: 'Do not use files as a direct source for implementation decisions when equivalent context is already provided in instruction context blocks.',
        },
    ],
    exceptions: [
        {
            description: `If the task requires project-map updates, allow editing only ${PERSISTENT_FILE.PROJECT_MAP} and apply "${POLICY.PROJECT_MAP_ACTUALIZATION}" as the fallback policy.`,
            fallback: {
                policy: POLICY.PROJECT_MAP_ACTUALIZATION,
                rules: [{ r: `Allow read and write operations only for ${PERSISTENT_FILE.PROJECT_MAP}.` }],
            },
        },
    ],
    rationale: [
        'Docs files often contain heavy framework content that is not needed for tasks and can bloat working context.',
    ],
    scope: {
        path: 'docs/**',
    },
};
