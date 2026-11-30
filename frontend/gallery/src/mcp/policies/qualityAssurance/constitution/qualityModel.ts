import { POLICY, POLICY_DOMAIN, QUALITY_LEVEL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const qualityModel: Policy = {
    name: POLICY.QUALITY_ASSURANCE_MODEL,
    domain: POLICY_DOMAIN.QUALITY_CONSTITUTION,
    description: 'Defines the repository-wide five-level quality model for testing scope and intent.',
    rules: [
        {
            r: `Follow a five-level quality model for test coverage:`,
            sr: [
                {
                    r: `${QUALITY_LEVEL.UNIT_TESTING} for frontend behavior that is not directly visible to the user.`,
                },
                { r: `${QUALITY_LEVEL.COMPONENT_TESTING} for frontend component-level unit behavior.` },
                {
                    r: `${QUALITY_LEVEL.CONTRACT_TESTING} with Zod and Vitest to validate real API response shapes.`,
                },
                {
                    r: `${QUALITY_LEVEL.E2E_TESTING} for frontend behavior specific to browser execution that is not reliably verifiable at unit level.`,
                },
                {
                    r: `${QUALITY_LEVEL.USER_JOURNEY_TESTING} for complex cross-page, cross-entity, and cross-domain flows.`,
                },
            ],
        },
    ],
    scope: {
        path: 'src/**',
    },
};
