import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const frontendLocalization: Policy = {
    name: POLICY.FRONTEND_LOCALIZATION,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description: 'Defines frontend localization layering and component-level locale usage rules.',
    rules: [
        {
            r: 'Classify strings as global-reusable or component-specific before adding locale entries.',
        },
        {
            r: `Store global shared texts in src/constants and component-specific texts in ${mentionSF(SF_MASK.LOCALE, 'ComponentName')} files.`,
        },
        {
            r: 'Prefer direct default export for local locale objects and default-import local locale into component modules.',
        },
        {
            r: 'Do not use global locale directly in component modules; map global values inside local locale files first.',
        },
    ],
    scope: {
        path: 'src/components/**',
    },
};
