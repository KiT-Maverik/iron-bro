import { POLICY, POLICY_DOMAIN, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';
export const reportingIncident: Policy = {
    name: POLICY.REPORTING_INCIDENT,
    domain: POLICY_DOMAIN.AI,
    description:
        'Defines mandatory incident intake and reporting workflow when a user points out AI behavior, policy, or framework problems.',
    rules: [
        {
            r: 'Apply this policy whenever the user reports a problem in AI behavior, policy compliance, routing, inheritance, or framework execution.',
        },
        {
            r: 'Restate the reported issue in precise, neutral terms before applying corrective changes.',
        },
        {
            r: 'Identify the affected instruction layer: entrypoint, playbook, activity, constitution, policy, or local scope.',
        },
        {
            r: 'If instructions conflict or are unclear, request clarification before making framework changes.',
        },
        {
            r: `For every user-reported AI framework problem, report an incident through the ${mentionTool(TOOL.WRITE_HISTORY)}.`,
        },
        {
            r: `Use ${mentionTool(TOOL.WRITE_HISTORY)} as the single way to record incidents and rely on its canonical entry format.`,
        },
        { r: 'Include what happened and what was corrected or requested in the incident summary.' },
    ],
    scope: {
        path: '*',
    },
    tools: [TOOL.WRITE_HISTORY],
};
