import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';

export const unitTestingMocks: Policy = {
    name: POLICY.UNIT_TESTING_MOCKS,
    domain: POLICY_DOMAIN.FRONTEND_TESTING,
    description: 'Defines mocking helper boundaries and dependency mocking rules.',
    rules: [
        {
            r: `Use ${mentionSF(SF_MASK.UNIT_MOCK)} for heavy mock setup; keep one mock helper domain per component unit spec.`,
        },
        {
            r: `${mentionSF(SF_MASK.UNIT_MOCK)} files may include top-level vi.mock(...) for external dependencies only, mock state, setup or reset API, and spy or builder helpers.`,
        },
        {
            r: `${mentionSF(SF_MASK.UNIT_MOCK)} files must not be imported by ${mentionSF(SF_MASK.UNIT_FIXTURE)} files, and specs using ${mentionSF(SF_MASK.UNIT_MOCK)} must call helper reset in beforeEach.`,
        },
        {
            r: `Keep assertions in ${mentionSF(SF_MASK.UNIT_SPEC)}; ${mentionSF(SF_MASK.UNIT_MOCK)} stores setup and state plumbing only.`,
        },
        { r: 'Do not mock components from src/components/*; mock external dependencies only.' },
        {
            r: 'When a component test exercises an internal hook that wraps API or query behavior, do not mock that hook directly; prefer mocking the API layer or other external dependencies below it so component-to-hook contract regressions remain visible.',
        },
        {
            r: 'When mocking API-shaped entities in component tests, prefer reusing API endpoint factories instead of duplicating hardcoded payloads.',
        },
    ],
    scope: {
        path: 'src/components/**',
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.UNIT_MOCK],
    },
};
