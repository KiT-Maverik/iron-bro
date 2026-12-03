import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/**
 * Edition-specific official online standards/cheat-sheet references, classified
 * as article under the existing book/article publication enum.
 */
export const curatedStandardPublicationSeeds = [
    {
        slug: "source-wcag",
        type: 'article',
        title: "Web Content Accessibility Guidelines (WCAG) 2.2",
        url: "https://www.w3.org/TR/WCAG22/",
    },
    {
        slug: "source-owasp-api-security-top-10-2023",
        type: 'article',
        title: "OWASP API Security Top 10 (2023)",
        url: "https://api-security.owasp.org/editions/2023/en/0x11-t10/",
    },
    {
        slug: "source-owasp-aisvs-1-0",
        type: 'article',
        title: "OWASP Artificial Intelligence Security Verification Standard (AISVS) 1.0",
        url: "https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs",
    },
    {
        slug: "source-owasp-agentic-top-10-2026",
        type: 'article',
        title: "OWASP Top 10 for Agentic Applications (2026)",
        url: "https://genai.owasp.org/top-10-for-agentic-applications-2026/",
    },
    {
        slug: "source-owasp-mcp-security-cheat-sheet",
        type: 'article',
        title: "OWASP MCP Security Cheat Sheet",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html",
    },
    {
        slug: "source-owasp-rag-security-cheat-sheet",
        type: 'article',
        title: "OWASP RAG Security Cheat Sheet",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html",
    },
] as const satisfies readonly PublicationSeed[];
