/** Presentation labels for the 13 canonical category codes (never stored slugs). */
const codeLabels: Readonly<Record<string, string>> = {
    AIE: 'AI engineering', ARC: 'Architecture', CDQ: 'Code Quality',
    MNT: 'Maintainability', CRS: 'Correctness', SEC: 'Security',
    PRF: 'Performance', RLB: 'Reliability', TST: 'Test Quality',
    ALY: 'Accessibility', UXP: 'User Experience', OBS: 'Observability',
    EFC: 'Engineering Efficiency',
};
const specialLabels: Readonly<Record<string, string>> = {
    'ai-engineering': 'AI engineering',
    'user-experience': 'User Experience',
    'test-quality': 'Test Quality',
    'engineering-efficiency': 'Engineering Efficiency',
};

export function categoryLabel(category: string): string {
    if (Object.hasOwn(codeLabels, category)) return codeLabels[category]!;
    return specialLabels[category] ?? category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Areas are review surfaces, not problem categories. */
export function areaLabel(area: string): string {
    const special: Readonly<Record<string, string>> = {
        api: 'API', 'ci-cd': 'CI/CD', mcp: 'MCP', rag: 'RAG',
        'agent-skills': 'Agent Skills', 'agent-context': 'Agent Context',
    };
    return special[area] ?? categoryLabel(area);
}
