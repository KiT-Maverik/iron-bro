import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const unitTestingFixtures: Policy = {
    name: POLICY.UNIT_TESTING_FIXTURES,
    domain: POLICY_DOMAIN.FRONTEND_TESTING,
    description: 'Defines fixture structure, boundaries, and selector ownership rules.',
    rules: [
        {
            r: `Use ${mentionSF(SF_MASK.UNIT_FIXTURE)} when setup is reused across cases or when selectors and test data are likely to drift.`,
        },
        {
            r: 'Keep fixture filename aligned with component name and export fixture object with <ComponentName>_FX naming.',
        },
        {
            r: 'Fixture contract should expose render, content, and testData, with content grouped by functional zones unless component is trivial.',
        },
        {
            r: `Keep assertions in ${mentionSF(SF_MASK.UNIT_SPEC)}; fixtures provide setup and access helpers only.`,
        },
        {
            r: 'Fixture files must not contain vi.mock(...) calls, shared mutable mock state, or imports of other fixtures.',
        },
        {
            r: 'If several fixture resets are needed, call resets explicitly in beforeEach in spec files.',
        },
        {
            r: 'Fixture files stay scoped to their own component contract and must not import child component files to proxy selectors or behavior.',
        },
        {
            r: `Cross-component assertions and selectors must come directly from the child component fixture inside ${mentionSF(SF_MASK.UNIT_SPEC)}.`,
        },
    ],
    scope: {
        path: 'src/components/**',
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.UNIT_FIXTURE],
    },
};
