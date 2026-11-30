import { POLICY, POLICY_DOMAIN, SF_MASK, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';
export const requirementEngineeringChangelogReview: Policy = {
    name: POLICY.REQUIREMENT_ENGINEERING_CHANGELOG_REVIEW,
    domain: POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    description:
        'Requires critical post-requirement review of changelogs, so only business-relevant or test-impacting changes are reflected in requirement coverage.',
    rules: [
        {
            r: `After writing requirement items, fetch changelogs via ${mentionTool(TOOL.GET_LOGS)} using the same functional scope that was used during requirement work for the object under test.`,
        },
        {
            r: 'Critically analyze changelog entries instead of treating every logged change as a requirement item.',
        },
        {
            r: 'Account only for changelog items that represent business requirements or that affect existing tests and their requirement coverage.',
        },
        {
            r: 'Ignore changelog entries that describe purely internal, organizational, or non-behavioral edits unless they change user-visible behavior or invalidate existing test expectations.',
        },
        {
            r: 'Use the changelog review to verify that meaningful business-relevant changes are covered by written requirement items or linked existing tests.',
        },
        {
            r: `If changelog review reveals a business-relevant or test-impacting item that was missed during requirement engineering and this review drives creation or correction of specification items, record that recovery through the ${mentionTool(TOOL.WRITE_TELEMETRY)}.`,
            sr: [
                {
                    r: `If changelog review does not reveal missed business-relevant or test-impacting items and no specification updates are made, do not call ${mentionTool(TOOL.WRITE_TELEMETRY)} for this step.`,
                },
            ],
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.E2E_SPEC, SF_MASK.CONTRACTS_SPEC],
    },
    tools: [TOOL.GET_LOGS, TOOL.WRITE_TELEMETRY],
};
