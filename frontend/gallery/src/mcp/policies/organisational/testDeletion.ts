import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const testDeletion: Policy = {
    name: POLICY.TEST_DELETION,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Defines the required protocol for deleting executable tests and spec placeholders.',
    rules: [
        {
            r: 'Delete tests or specification placeholders only when the corresponding behavior is explicitly removed from scope.',
        },
        {
            r: 'Document every test deletion with file path, removed test name, and explicit removed-behavior reason.',
        },
        { r: 'Post deleted-test disclosure in chat in the required format.' },
    ],
    rationale: [
        'Test names are stakeholder-approved requirement statements and require traceable removal reasons.',
        'Deletion protocol preserves requirement continuity when behavior is changed or removed.',
    ],
    scope: {
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.E2E_SPEC, SF_MASK.CONTRACTS_SPEC],
    },
};
