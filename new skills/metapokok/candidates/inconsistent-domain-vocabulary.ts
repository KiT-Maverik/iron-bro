import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "inconsistent-domain-vocabulary",
    name: "Inconsistent Domain Vocabulary",
    summary: "One established business concept is referred to by incompatible names across contracts and documentation, causing consumers to infer different rules for the same underlying entity.",
    source: "ai",
    category: "MNT",
    areas: ["repository","documentation"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "The same domain concept, lifecycle or event receives multiple labels across bounded modules, exposed APIs, types or glossary definitions without an explicit translation. Developers may assume that two labels identify different concepts or model them separately even though they share the same invariants and identity. This is the many-names-for-one-concept case, not one word ambiguously covering multiple concepts.",
    consequences: "When one concept has inconsistent names, change requests can target different code paths and teams may implement redundant conversions or mismatched validation. Consumers can map the same business event into multiple types and accidentally omit one integration path.",
    detection: "Choose an independently identified domain entity or event and compare glossary definitions, public types, persistence identifiers, API payloads and users of the concept. Establish whether the names truly refer to the same identity and lifecycle by checking examples and business invariants. Exclude deliberate context translation or technical/consumer-facing nomenclature with explicit mapping.",
    recommendations: "A coherent glossary and explicitly documented context-to-context translations may keep contracts aligned. Where renaming is warranted, consider compatibility and migration constraints for published APIs rather than changing all public names at once.",
    exceptions: "Different bounded contexts can legitimately use distinct terminology and anti-corruption translations. Synonyms in natural-language documentation are not automatically an engineering issue unless the divergent terms create an actual contract or domain understanding risk.",
    supportingPublications: ["matt-pocock-skill-domain-modeling"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/domain-modeling/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
