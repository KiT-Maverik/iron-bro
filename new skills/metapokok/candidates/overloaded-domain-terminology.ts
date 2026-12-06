import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "overloaded-domain-terminology",
    name: "Overloaded Domain Terminology",
    summary: "A shared domain term ambiguously denotes multiple concepts with different invariants, leading specifications and public interfaces to mix incompatible meanings.",
    source: "ai",
    category: "MNT",
    areas: ["documentation","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Words such as account, user, session or cancellation are used for different domain identities, state transitions or business obligations without enough contextual qualifiers. A consumer can misapply a rule for one concept to another because the interface or glossary presents both under the same name. This is one-name-for-different-concepts, not inconsistent aliases for the same entity.",
    consequences: "If distinct concepts share an unclear name, specifications can be interpreted differently across teams and validations may be applied to the wrong entity or lifecycle. Changes to one operation can accidentally affect another, while reviewers overlook the difference because signatures or documentation appear consistent.",
    detection: "Gather uses of the disputed term in an actual user journey, code interfaces, tests, glossary and API contracts. Compare the identity, lifecycle, authorization, cardinality and error behavior behind each occurrence, using concrete scenarios where the meanings diverge. Verify whether bounded-context boundaries or namespaced types already disambiguate legitimate shorthand.",
    recommendations: "Make domain distinctions explicit through context-aware terms, glossary entries, type names and documented cross-context mappings. Discuss compatibility consequences before renaming externally visible fields and preserve familiar shorthand where its meaning is unambiguous.",
    exceptions: "Established short terms within a clear bounded context can be entirely safe even if another context uses the same word. Do not treat shared English vocabulary as a defect without demonstrating materially different business concepts and an ambiguous boundary.",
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
