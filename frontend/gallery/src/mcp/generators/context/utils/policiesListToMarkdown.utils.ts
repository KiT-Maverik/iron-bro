import type { PoliciesListContext } from '@mcp/schemas';

export const policiesListToMarkdown = (object: PoliciesListContext): string[] =>
    object.content.map((item) => {
        const policies = item.policies.join(', ');

        return `- ${item.domain} (${item.domainDescription}): ${policies}`;
    });
