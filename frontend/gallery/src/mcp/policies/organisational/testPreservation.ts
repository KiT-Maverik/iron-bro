import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const testPreservation: Policy = {
    name: POLICY.TEST_PRESERVATION,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Defines behavior rules for maintaining existing tests and their requirement identity.',
    rules: [{ r: 'Do not delete tests.' }, { r: 'Do not rename tests.' }],
    rationale: [
        'Requirement is the canonical test name that defines expected behavior.',
        'Test implementation is the verification mechanism for that requirement.',
        'Stable test names preserve traceability across requirement evolution and review history.',
    ],
    exceptions: [
        {
            description:
                'Test deletion is allowed only when the corresponding behavior is explicitly removed from scope.',
            fallback: {
                policy: POLICY.TEST_DELETION,
            },
        },
        {
            description:
                'Test rename is allowed when functionality changed or when the requirement was clarified or expanded.',
            fallback: {
                rules: [
                    {
                        r: 'Allow test rename only when functionality changed or requirement wording was clarified or expanded.',
                    },
                ],
            },
        },
    ],
    scope: {
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.E2E_SPEC, SF_MASK.CONTRACTS_SPEC],
    },
};
