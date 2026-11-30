import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendTestingSelectorRules: Policy = {
    name: POLICY.FRONTEND_TESTING_SELECTOR_RULES,
    domain: POLICY_DOMAIN.FRONTEND_TESTING,
    description: 'Defines universal selector strategy for frontend unit and end-to-end tests.',
    rules: [
        {
            r: 'Use accessibility-first selectors for interactive elements and controls when applicable.',
        },
        {
            r: 'Use this query order: 1) accessibility selector, 2) test-id selector when accessibility selector is not applicable or not stable enough for the tested contract.',
        },
        {
            r: 'Keep selector values centralized in scope constants; do not hardcode selector strings in test specs, fixtures, mocks, or POM files.',
        },
        {
            r: 'Do not use fragile text-only or presentation-only selectors when stable accessibility or test-id selectors can be provided.',
        },
        {
            r: 'If a required element has no stable selector contract, update component markup and constants first, then reference the new selector in tests.',
        },
    ],
    scope: {
        path: 'src/**',
        sf: [
            SF_MASK.UNIT_SPEC,
            SF_MASK.E2E_SPEC,
            SF_MASK.E2E_POM,
            SF_MASK.UNIT_FIXTURE,
            SF_MASK.UNIT_MOCK,
            SF_MASK.CONSTANTS,
            SF_MASK.LOCALE,
        ],
    },
};
