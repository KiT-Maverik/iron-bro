import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const contractTestingGoal: Policy = {
    name: POLICY.CONTRACT_TESTING_GOAL,
    domain: POLICY_DOMAIN.CONTRACT_TESTING,
    description: 'Defines API contractTesting intent and mandatory schema validation checks for endpoint responses.',
    rules: [
        {
            r: 'Use contract tests to validate response shape compatibility, not to prove end-to-end API operability.',
        },
        {
            r: 'Validate each response by parsing with the corresponding ready Zod schema for that operation.',
        },
        {
            r: 'Enforce strict schema compatibility for contract responses: required fields must be present, field types must match, and extra unexpected keys must be rejected.',
            sr: [
                {
                    r: 'Prefer the shared strict contract parser utility (src/api/utils/contract-schema.utils.ts) in contract tests so unexpected backend keys are detected consistently.',
                },
                {
                    r: 'For collection responses, do not treat schema-parse success on an empty array or empty content collection as sufficient proof of item-level contract validity. When the test is intended to validate item payload shape, assert that at least one item is present or otherwise document that only the empty-state/top-level contract is being validated.',
                },
                {
                    r: `When an endpoint operation returns no payload (void/empty body), do not add response-schema parsing assertions for that operation. Keep an explicit skipped placeholder requirement in ${mentionSF(SF_MASK.CONTRACTS_SPEC)} using the endpoint operation name and a short inline note that parsing is not applicable because no payload is returned.`,
                },
            ],
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.CONTRACTS_SPEC, SF_MASK.SCHEMA],
    },
};
