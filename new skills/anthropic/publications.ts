import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Original, pinned skill entrypoints; no copied upstream content. */
export const anthropicSkillPublications = [
    {
        slug: "anthropic-skill-creator",
        type: 'article',
        title: "Anthropic Skills: Skill Creator",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/SKILL.md",
    },
    {
        slug: "anthropic-mcp-builder",
        type: 'article',
        title: "Anthropic Skills: MCP Builder",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/mcp-builder/SKILL.md",
    },
    {
        slug: "anthropic-claude-api",
        type: 'article',
        title: "Anthropic Skills: Claude API",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/SKILL.md",
    },
    {
        slug: "anthropic-webapp-testing",
        type: 'article',
        title: "Anthropic Skills: Web Application Testing",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing/SKILL.md",
    },
    {
        slug: "anthropic-doc-coauthoring",
        type: 'article',
        title: "Anthropic Skills: Document Co-Authoring",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/doc-coauthoring/SKILL.md",
    },
] satisfies PublicationSeed[];
