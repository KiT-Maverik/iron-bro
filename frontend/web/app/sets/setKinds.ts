/** Temporary, explicit frontend classification until signal_sets.type is introduced in PostgreSQL. */
export const SIGNAL_SET_KINDS = [
    { value: 'all', label: 'All' },
    { value: 'book', label: 'Books' },
    { value: 'legend', label: 'Legends' },
    { value: 'faang', label: 'FAANG' },
    { value: 'big-tech', label: 'Big Tech' },
    { value: 'standard', label: 'Standards' },
    { value: 'community', label: 'Community' },
    { value: 'other', label: 'Other' },
] as const;

export type SignalSetKind = (typeof SIGNAL_SET_KINDS)[number]['value'];

/** Unknown/new set slugs show up in Other instead of silently inheriting a type. */
const setKindBySlug: Readonly<Record<string, Exclude<SignalSetKind, 'all' | 'community' | 'other'>>> = {
    'a-philosophy-of-software-design': 'book',
    'antipatterns-1998': 'book',
    'clean-architecture': 'book',
    'clean-code-1e': 'book',
    'clean-code-2e': 'book',
    'code-complete-2e': 'book',
    'company-airbnb': 'big-tech',
    'company-amazon-aws': 'faang',
    'company-anthropic': 'big-tech',
    'company-cloudflare': 'big-tech',
    'company-cohere': 'big-tech',
    'company-databricks': 'big-tech',
    'company-dropbox': 'big-tech',
    'company-github': 'big-tech',
    'company-gitlab': 'big-tech',
    'company-google': 'faang',
    'company-hugging-face': 'big-tech',
    'company-ibm': 'big-tech',
    'company-jetbrains': 'big-tech',
    'company-meta': 'faang',
    'company-microsoft': 'big-tech',
    'company-mistral-ai': 'big-tech',
    'company-netflix': 'faang',
    'company-nvidia': 'big-tech',
    'company-openai': 'big-tech',
    'company-planetscale': 'big-tech',
    'company-prisma': 'big-tech',
    'company-salesforce': 'big-tech',
    'company-shopify': 'big-tech',
    'company-spotify': 'big-tech',
    'company-stripe': 'big-tech',
    'company-thoughtworks': 'big-tech',
    'company-uber': 'big-tech',
    'company-vercel': 'big-tech',
    'company-zalando': 'big-tech',
    'dependency-injection-principles-practices-patterns': 'book',
    'designing-data-intensive-applications': 'book',
    'effective-typescript-2e': 'book',
    'microservices-antipatterns-pitfalls': 'book',
    'refactoring-databases': 'book',
    'release-it-1e': 'book',
    'secure-by-design': 'book',
    'software-architecture-patterns': 'book',
    'software-engineering-at-google': 'book',
    'source-owasp-agentic-top-10-2026': 'standard',
    'source-owasp-aisvs-1-0': 'standard',
    'source-owasp-api-security-top-10-2023': 'standard',
    'source-owasp-mcp-security-cheat-sheet': 'standard',
    'source-owasp-rag-security-cheat-sheet': 'standard',
    'source-wcag': 'standard',
    'sql-antipatterns': 'book',
    'the-clean-coder': 'book',
    'unclebob-signals': 'legend',
    'unit-testing-principles-practices-patterns': 'book',
    'working-effectively-with-legacy-code': 'book',
    'xunit-test-patterns': 'book',
    'your-code-as-a-crime-scene': 'book',
};

export function signalSetKind(slug: string): SignalSetKind {
    return setKindBySlug[slug] ?? 'other';
}

export function parseSignalSetKind(value: unknown): SignalSetKind {
    return typeof value === 'string' && SIGNAL_SET_KINDS.some((option) => option.value === value)
        ? (value as SignalSetKind)
        : 'all';
}
