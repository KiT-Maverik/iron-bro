/**
 * Lightweight introduction to Iron Bro for a user-selected AI agent.
 * The authoritative machine-readable product metadata remains /api/agents/home;
 * the MCP server provides its full instructions during connection.
 */
export type AgentOnboardingPromptOptions = {
    websiteOrigin: string;
    publicApiBaseUrl: string | null;
};

function httpOrigin(value: string | null): string | null {
    if (!value) return null;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : null;
    } catch {
        return null;
    }
}

export function buildAgentOnboardingPrompt({
    websiteOrigin,
    publicApiBaseUrl,
}: AgentOnboardingPromptOptions): string {
    const siteOrigin = new URL(websiteOrigin).origin;
    const backendOrigin = httpOrigin(publicApiBaseUrl);
    const homeUrl = new URL('/api/agents/home', siteOrigin).toString();
    const mcpUrl = new URL('/api/mcp', siteOrigin).toString();
    const publicApiInfo = backendOrigin
        ? `- Public read-only catalog (separate Express backend; verify reachability):
  GET ${backendOrigin}/api/visitor/signals?category=ARC&limit=10
  GET ${backendOrigin}/api/visitor/signals/{id}
  GET ${backendOrigin}/api/visitor/sets`
        : `- Public read-only catalog: served from a separate Express backend. Its public origin is not configured here. Inspect ${homeUrl} for current discovery metadata; do not assume the website hosts the visitor API.`;

    return [
        'Help me get started with Iron Bro, an agent-native catalog of context-aware engineering signals for reviewing AI-generated code.',
        'A signal is a prompt to investigate, not a proven defect, a universal rule, or permission to refactor.',
        '',
        'Official discovery entry points:',
        `- Website: ${siteOrigin}`,
        `- Agent-readable overview and connection metadata: ${homeUrl}`,
        `- Use cases: ${new URL('/api/agents/use-cases', siteOrigin).toString()}`,
        `- Q&A: ${new URL('/api/agents/qa', siteOrigin).toString()}`,
        `- About: ${new URL('/api/agents/about', siteOrigin).toString()}`,
        `- LLM guidance: ${new URL('/llms.txt', siteOrigin).toString()}`,
        `- Remote MCP server (Streamable HTTP): ${mcpUrl}`,
        publicApiInfo,
        '',
        'Please:',
        '1. Read the official discovery endpoints you can access. Explain in plain language what Iron Bro does, how a review works, and how Free reporting and privacy-withheld feedback differ from Premium. Do not confuse the public read-only catalog with authenticated MCP review tools.',
        '2. Check the current integration availability instead of assuming that the MCP endpoint, OAuth, user registration, backend, or subscriptions are operational. If you cannot access a URL or connect to MCP, say so plainly and use whatever official public documentation is available.',
        '3. If your environment supports remote MCP and the service is ready, show me the precise steps to connect to the URL above and complete any real sign-in or registration flow. Ask for my approval before connecting or authorizing access. Never invent a sign-up URL, request secrets in chat, or claim that a connection was established without evidence.',
        '4. When MCP connects, read its server-provided instructions and tool schemas as the source of truth. Explain how to select relevant categories or sets, inspect evidence and exceptions, request owner decisions, and obtain explicit consent before reporting any project information. Do not automatically fetch batches, submit reports, or change code.',
        '5. Suggest one practical first review based on my repository and ask what I would like to examine. If connection is not ready, explain what I can explore using the public read-only endpoints today.',
    ].join('\n');
}
