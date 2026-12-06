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
    {
        slug: "anthropic-skill-creator-evaluation-schemas",
        type: 'article',
        title: "Anthropic Skill Creator: Evaluation Data Schemas",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/references/schemas.md",
    },
    {
        slug: "anthropic-mcp-builder-best-practices",
        type: 'article',
        title: "Anthropic MCP Builder: MCP Server Best Practices",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/mcp-builder/reference/mcp_best_practices.md",
    },
    {
        slug: "anthropic-mcp-builder-typescript-v2",
        type: 'article',
        title: "Anthropic MCP Builder: TypeScript SDK v2 Implementation Guide",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/mcp-builder/reference/node_mcp_server_v2.md",
    },
    {
        slug: "anthropic-claude-api-tool-use",
        type: 'article',
        title: "Anthropic Claude API: Tool Use Concepts",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/tool-use-concepts.md",
    },
    {
        slug: "anthropic-claude-api-agent-design",
        type: 'article',
        title: "Anthropic Claude API: Agent Design Patterns",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/agent-design.md",
    },
    {
        slug: "anthropic-claude-api-prompt-caching",
        type: 'article',
        title: "Anthropic Claude API: Prompt Caching Design",
        url: "https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/prompt-caching.md",
    },
] satisfies PublicationSeed[];
