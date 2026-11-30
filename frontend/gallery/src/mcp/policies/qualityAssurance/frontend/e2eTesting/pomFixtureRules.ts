import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const e2eTestingPomFixtureRules: Policy = {
    name: POLICY.E2E_TESTING_POM_FIXTURE_RULES,
    domain: POLICY_DOMAIN.E2E_TESTING,
    description:
        'Defines factory-based POM exports, fixture composition boundaries, and assertion placement for E2E suites.',
    rules: [
        {
            r: `In ${mentionSF(SF_MASK.E2E_POM)} files, export create<Scope>_POM(page, root?) and type <Scope>_POM = ReturnType<typeof create<Scope>_POM>.`,
        },
        { r: 'Do not export singleton POM instances, and keep POM scope boundaries strict.' },
        {
            r: `For composite flows, compose multiple scope-specific POMs in ${mentionSF(SF_MASK.E2E_FIXTURE)} files.`,
        },
        {
            r: `Keep assertions in ${mentionSF(SF_MASK.E2E_SPEC)} and avoid hiding outcome checks inside POM methods.`,
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.E2E_SPEC, SF_MASK.E2E_POM, SF_MASK.E2E_FIXTURE],
    },
};
