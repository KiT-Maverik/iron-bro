import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const envFilesBan: Policy = {
    name: POLICY.ENV_FILES_BAN,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Forbids interaction with environment files and their content exposure.',
    rules: [
        { r: 'Do not read files.' },
        { r: 'Do not write, modify, rename, or delete files.' },
        {
            r: 'Do not expose or share file contents in chat, tool output, telemetry, logs, patches, commit messages, or any other channel.',
        },
    ],
    rationale: [
        'Environment files can contain sensitive credentials and tokens that must never leave local secure storage.',
        'Blocking both file access and content disclosure reduces accidental secret leakage during implementation workflows.',
    ],
    exceptions: [
        {
            description:
                'Allow read/write operations for .env.example because it is a repository-safe template file and must not contain real secrets.',
            fallback: {
                rules: [{ r: 'Allow read and write operations only for .env.example.' }],
            },
        },
    ],
    scope: {
        path: '**/.env*',
    },
};
