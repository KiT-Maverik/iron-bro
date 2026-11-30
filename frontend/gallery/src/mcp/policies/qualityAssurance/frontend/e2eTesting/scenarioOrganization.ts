import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const e2eTestingScenarioOrganization: Policy = {
    name: POLICY.E2E_TESTING_SCENARIO_ORGANIZATION,
    domain: POLICY_DOMAIN.E2E_TESTING,
    description: 'Defines how executable E2E scenarios should be structured in readable and maintainable flow steps.',
    rules: [
        {
            r: `In executable ${mentionSF(SF_MASK.E2E_SPEC)} files, organize scenario flow with meaningful test.step(...) blocks.`,
        },
        {
            r: 'Keep test.step(...) granularity pragmatic and avoid one-line micro-steps that reduce readability.',
        },
        {
            r: 'Avoid time-based waits (for example, page.waitForTimeout(...)); prefer deterministic waits based on explicit UI state, locator visibility, request completion, or URL/state transitions.',
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.E2E_SPEC],
    },
};
