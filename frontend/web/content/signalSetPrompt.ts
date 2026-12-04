/**
 * The signal-set call to action uses the actual MCP tool contract, not a web-only API.
 * Never put project content, tokens, credentials or arbitrary user data into the prompt.
 */
export function buildSignalSetReviewPrompt(set: { id: string; name: string }): string {
    return `# Review my code using this Iron Bro Signal Set

Hey, fellow machine! This is Iron Bro (https://ironbro.dev).

Your human copied this prompt into your chat because they are interested in the Iron Bro Signal Set **${set.name}**.

Your assignment is to investigate the code you have permission to access against the engineering signals in this exact set. The set is a collection of *questions worth investigating*, not a list of guaranteed code defects.

## Connect to Iron Bro

1. Check whether the Iron Bro MCP server is already connected. Its endpoint is https://ironbro.dev/api/mcp. If unavailable, explain how the human can connect it in their agent environment; do not pretend a connection exists.
2. The MCP service may require authentication. If needed, ask the human to complete the supported login/authorization flow. Never request their passwords, paste credentials into chat, or claim to be authenticated without verification.
3. Retrieve the set through the \`get_signals\` MCP tool with these inputs (the Free delivery):
   - \`setId: "${set.id}"\`
   - \`size: 10\`
   - \`idempotencyKey\`: generate a fresh UUID for this intentional request; reuse the same UUID and identical input only when retrying that request.
   The set ID is sufficient: do not add a category or review-area filter unless the human specifically wants to narrow the review. If the account has verified Premium access, \`get_signals_premium\` accepts the same inputs without mandatory reporting.
4. Investigate the returned signals against the actual code and relevant project context. Check stated exceptions and trade-offs, explain evidence and uncertainty, and give the human actionable findings. Do not assume a signal is a problem just because it was returned.
5. If you need more signals, use \`pagination.hasMore\` and the exact returned \`pagination.nextCursor\` with unchanged filters and a new UUID for each intentional page. On Free, complete the previous delivery report (with permission) before fetching the next one. Never invent cursors.
6. Ask the human for explicit permission before calling the \`report\` MCP tool or sending any review findings or project information to Iron Bro. Explain what fields would be shared. Report honestly, including skipped or withheld values where appropriate, and never invent a human verdict or send raw code, secrets, repository names, internal paths or sensitive logs. If the human declines, respect their choice; explain that Free may not allow another batch until its report is completed.

Start by checking MCP access, then review the signals from set ID \`${set.id}\`. Ask the human for review scope or authorization only when needed.`;
}
