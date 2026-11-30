import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const requirementQualityGate: Policy = {
    name: POLICY.REQUIREMENT_QUALITY_GATE,
    domain: POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    description: 'Defines the quality standard for requirements after requirement analysis is complete.',
    rules: [
        {
            r: 'Before adding a new requirement item, verify that it does not duplicate an existing requirement or executable test present in scope.',
        },
        {
            r: 'Write requirement items for meaningful behavior outcomes introduced or changed in the object under analysis, not for every intermediate edit note.',
        },
        { r: 'Phrase requirement items around current observable behavior.' },
        { r: 'Use behavior-first wording with requirement verbs such as should and must.' },
        {
            r: 'Avoid comparison wording like instead of, through shared, or similar implementation-history framing.',
        },
        {
            r: 'Group new placeholders under behavior-focused describe blocks rather than abstract buckets like "requirements".',
        },
        {
            r: 'In page-level specs, cover page-level values and integration only; do not duplicate child-component behavior that belongs to the child component specification scope.',
        },
        {
            r: `When requirement work creates new test spec files, file names must use either ${mentionSF(SF_MASK.UNIT_SPEC, 'feature-name')} or ${mentionSF(SF_MASK.E2E_SPEC, 'feature-name')} suffix patterns based on test level.`,
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.E2E_SPEC, SF_MASK.CONTRACTS_SPEC],
    },
};
