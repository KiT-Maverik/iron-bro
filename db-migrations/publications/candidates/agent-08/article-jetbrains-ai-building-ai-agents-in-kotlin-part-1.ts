import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/**
 * Editorial supporting-publication candidate for Agent 8 (PR #85).
 * Referenced by: signals/tooling/TL-008.md
 * Source metadata originates in the cited Markdown; verify independently
 * before promotion to the trusted publication registry.
 */
const publication = {
    slug: 'article-jetbrains-ai-building-ai-agents-in-kotlin-part-1',
    type: 'article',
    title: 'Building AI Agents in Kotlin – Part 1: A Minimal Coding Agent',
    url: 'https://blog.jetbrains.com/ai/2025/11/building-ai-agents-in-kotlin-part-1-a-minimal-coding-agent/',
} satisfies PublicationSeed;

export default publication;
