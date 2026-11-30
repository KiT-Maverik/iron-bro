import { POLICY_DOMAIN_DESCRIPTION, type POLICY_DOMAIN } from '@mcp/constants';
import type { Instruction, Policy } from '@mcp/schemas';
import { POLICY_SET_DOMAIN_ORDER } from '@mcp/utils';

import { contextToMarkdown } from '@mcp/generators/context/contextDocs.utils';
import { policyToMarkdown } from '../policy/policyToMarkdown.utils';

const nestPolicyMarkdown = (policy: Policy): string =>
    policyToMarkdown(policy)
        .trim()
        .replace(/^#\s+/gm, '#### ')
        .replace(/^##\s+/gm, '##### ');

export const instructionToMarkdown = (instruction: Instruction): string => {
    const sections: string[] = [`# ${instruction.name}`];

    sections.push('');
    sections.push(instruction.description.trim());

    if ((instruction.contexts?.length ?? 0) > 0) {
        sections.push('');
        sections.push('## Context');

        for (const context of instruction.contexts ?? []) {
            sections.push('');
            sections.push(`### ${context.type}`);
            sections.push(context.description.trim());
            sections.push('');
            sections.push(...contextToMarkdown(context));
        }
    }

    sections.push('');
    sections.push('## Policies');

    for (const domain of POLICY_SET_DOMAIN_ORDER) {
        const policiesInDomain = instruction.policySet[domain as POLICY_DOMAIN];

        if (!policiesInDomain || policiesInDomain.length === 0) {
            continue;
        }

        sections.push('');
        sections.push(`### ${domain}`);
        sections.push(POLICY_DOMAIN_DESCRIPTION[domain]);

        for (const policy of policiesInDomain) {
            sections.push('');
            sections.push(nestPolicyMarkdown(policy));
        }
    }

    return `${sections.join('\n')}\n`;
};
