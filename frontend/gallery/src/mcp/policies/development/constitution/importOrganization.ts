import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const importOrganization: Policy = {
    name: POLICY.IMPORT_ORGANIZATION,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description: 'Defines import grouping order.',
    rules: [
        { r: 'Keep imports grouped in this order: third-party, alias (@/), local relative.' },
        { r: 'Keep one empty line between import groups.' },
    ],
    exceptions: [
        {
            description:
                'If code correctness requires a different import order, allow only the required imports to be out of order.',
            fallback: {
                rules: [
                    { r: 'Place a short comment directly above the out-of-order import block.' },
                    {
                        r: 'The comment must summarize why the default order is intentionally broken for correctness.',
                    },
                ],
            },
        },
    ],
    scope: {
        path: 'src/**',
    },
};
