import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const frontendStyles: Policy = {
    name: POLICY.FRONTEND_STYLES,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description: 'Defines frontend style composition conventions.',
    rules: [
        {
            r: `Prefer inline sx for simple styling and move styles to ${mentionSF(SF_MASK.STYLES)} when an inline object exceeds three style properties.`,
        },
        {
            r: `In ${mentionSF(SF_MASK.STYLES)} keep styles atomic, typed with SxProps, and grouped by functional zones in default export.`,
        },
        { r: 'Import styles via default import named styles.' },
    ],
    scope: {
        path: 'src/components/**',
    },
};
