import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendComponentRequirementOrganization: Policy = {
    name: POLICY.FRONTEND_COMPONENT_REQUIREMENT_ORGANIZATION,
    domain: POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    description: 'Defines how requirements are organized in frontend component unit specs.',
    rules: [
        {
            r: 'For a nested component (not at the top level of widgets, layout, or pages), place the parent component describe block first.',
        },
        {
            r: 'Inside the parent component describe block, add a nested describe block named after the current component under test.',
        },
        {
            r: 'Inside the component describe block, group requirement placeholders into semantic behavior-focused describe groups.',
        },
        {
            r: 'When testing component support mechanisms that live in suffix files (for example utilities or hooks), add a dedicated describe block named by the tested entity type before writing its tests.',
        },
        {
            r: 'Keep each requirement placeholder aligned to the component behavior contract represented by that semantic group.',
        },
    ],
    scope: {
        path: 'src/components/**',
        sf: [SF_MASK.UNIT_SPEC],
    },
};
