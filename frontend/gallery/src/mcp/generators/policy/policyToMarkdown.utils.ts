import type { Policy, PolicyRule } from '@mcp/schemas';

const renderScope = (scope: Policy['scope']): string[] => {
    const lines: string[] = [];

    if (scope.path) {
        lines.push(`- path: \`${scope.path}\``);
    }

    if (scope.files && scope.files.length > 0) {
        lines.push('- files:');
        lines.push(...scope.files.map((file) => `  - \`${file}\``));
    }

    if (scope.sf && scope.sf.length > 0) {
        lines.push('- suffix masks:');
        lines.push(...scope.sf.map((mask) => `  - \`${mask}\``));
    }

    return lines.length > 0 ? lines : ['- global'];
};

const renderRuleTree = (rule: PolicyRule, indent = ''): string[] => {
    const lines = [`${indent}- ${rule.r}`];

    if (rule.sr && rule.sr.length > 0) {
        for (const subRule of rule.sr) {
            lines.push(...renderRuleTree(subRule, `${indent}  `));
        }
    }

    return lines;
};

const renderRule = (rule: Policy['rules'][number], index: number): string[] => {
    const [firstLine, ...rest] = renderRuleTree(rule);
    return [`${index}. ${firstLine.slice(2)}`, ...rest];
};

export const policyToMarkdown = (policy: Policy): string => {
    const sections: string[] = [];

    sections.push(`# ${policy.name}`);
    sections.push('');
    sections.push(policy.description);
    sections.push('');
    sections.push('## Scope');
    sections.push(...renderScope(policy.scope));
    sections.push('');
    sections.push('## Rules');
    sections.push(...policy.rules.flatMap((rule, index) => renderRule(rule, index + 1)));

    if (policy.rationale && policy.rationale.length > 0) {
        sections.push('');
        sections.push('## Rationale');
        sections.push(...policy.rationale.map((item) => `- ${item}`));
    }

    if (policy.exceptions && policy.exceptions.length > 0) {
        sections.push('');
        sections.push('## Exceptions');

        for (const exception of policy.exceptions) {
            sections.push(`- ${exception.description}`);

            if (exception.activeInstructionType && exception.activeInstructionType.length > 0) {
                sections.push('  - active instruction types:');
                sections.push(...exception.activeInstructionType.map((type) => `    - \`${type}\``));
            }

            if (exception.fallback.policy) {
                sections.push(`  - fallback policy: \`${exception.fallback.policy}\``);
            }

            if (exception.fallback.rules && exception.fallback.rules.length > 0) {
                sections.push('  - fallback rules:');

                for (const rule of exception.fallback.rules) {
                    sections.push(...renderRuleTree(rule, '    '));
                }
            }
        }
    }

    if (policy.overrides && policy.overrides.length > 0) {
        sections.push('');
        sections.push('## Overrides');
        sections.push(...policy.overrides.map((name) => `- \`${name}\``));
    }

    if (policy.tools && policy.tools.length > 0) {
        sections.push('');
        sections.push('## Tools');
        sections.push(...policy.tools.map((tool) => `- \`${tool}\``));
    }

    return `${sections.join('\n')}\n`;
};
