import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/**
 * Draft publication seeds for the Matt Pocock candidate set.
 * Do NOT import into db-migrations/publications until the signals are reviewed.
 * Each candidate's supportingPublications values resolve to these slugs.
 */
export const mattPocockPublicationSeeds = [
    {
        "slug": "matt-pocock-skill-codebase-design",
        "type": "article",
        "title": "Matt Pocock Skills — Codebase Design",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/codebase-design/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-improve-codebase-architecture",
        "type": "article",
        "title": "Matt Pocock Skills — Improve Codebase Architecture",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/improve-codebase-architecture/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-tdd",
        "type": "article",
        "title": "Matt Pocock Skills — Test-Driven Development",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/tdd/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-writing-for-agents",
        "type": "article",
        "title": "Matt Pocock Skills — Writing for Agents",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/writing-for-agents/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-domain-modeling",
        "type": "article",
        "title": "Matt Pocock Skills — Domain Modeling",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/domain-modeling/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-code-review",
        "type": "article",
        "title": "Matt Pocock Skills — Code Review",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/code-review/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-diagnosing-bugs",
        "type": "article",
        "title": "Matt Pocock Skills — Diagnosing Bugs",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/diagnosing-bugs/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-retro",
        "type": "article",
        "title": "Matt Pocock Skills — Retrospective",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/retro/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-to-spec",
        "type": "article",
        "title": "Matt Pocock Skills — To Spec",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/to-spec/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-handoff",
        "type": "article",
        "title": "Matt Pocock Skills — Handoff",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/handoff/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-chief-of-staff",
        "type": "article",
        "title": "Matt Pocock Skills — Chief of Staff",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/in-progress/chief-of-staff/SKILL.md"
    },
    {
        "slug": "matt-pocock-skill-setup-ts-deep-modules",
        "type": "article",
        "title": "Matt Pocock Skills — Setup TS Deep Modules",
        "url": "https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/in-progress/setup-ts-deep-modules/SKILL.md"
    }
] as const satisfies readonly PublicationSeed[];
