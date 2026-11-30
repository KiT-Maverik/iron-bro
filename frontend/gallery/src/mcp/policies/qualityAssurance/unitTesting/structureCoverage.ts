import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const unitTestingStructureCoverage: Policy = {
    name: POLICY.UNIT_TESTING_STRUCTURE_COVERAGE,
    domain: POLICY_DOMAIN.UNIT_TESTING,
    description: 'Defines behavior-first coverage intent and type-safety expectations in unit tests.',
    rules: [
        { r: 'Prioritize behavior-contract coverage over implementation details.' },
        {
            r: 'Cover critical states with minimal meaningful scenarios: render, interaction, state change, and relevant error or edge paths.',
        },
        {
            r: 'Aim for high-signal tests where each case protects one behavior requirement from regression.',
        },
        {
            r: 'For heavy third-party mocks or large mock-only entities, prefer TestAny from @types instead of raw any.',
        },
        {
            r: 'Use raw any in tests only when absolutely necessary and prefer a local typed alias or TestAny first.',
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.UNIT_SPEC],
    },
};
