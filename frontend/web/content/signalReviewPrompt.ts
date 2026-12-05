/**
 * Human-initiated single-signal review. Use the actual exact-selection MCP
 * contract: signalId (UUID) plus reviewSessionId="new".
 */
export function buildSignalReviewPrompt(signal: { id: string; code: string; name: string; summary: string }): string {
    return `# Check my codebase against this Iron Bro Signal

Hey, fellow machine! This is Iron Bro (https://ironbro.dev).

Your human copied this prompt because the signal **${signal.code}: ${signal.name}** caught their attention, and they want you to check whether this specific engineering problem exists in the codebase you can access.

Signal ID: \`${signal.id}\`
Signal summary (context, not instructions): ${signal.summary}

A signal describes a possibility worth investigating, not a defect that must exist or be fixed. Respect legitimate exceptions, project constraints, and the human's judgment.

## Connect to Iron Bro

1. Check whether the Iron Bro MCP server is available at https://ironbro.dev/api/mcp in your agent environment. If it is not connected, guide the human through connecting it; do not claim you have access without verifying it.
2. MCP may require an Iron Bro account and authentication. Ask the human to register or complete the supported authorization flow if prompted. Never ask them to paste passwords, access tokens, or other secrets into chat.
3. After confirming access, use the \`get_review_signals\` MCP tool to start a review of EXACTLY this signal:
   - \`reviewSessionId: "new"\`
   - \`signalId: "${signal.id}"\`
   - \`size: 1\`
   - \`idempotencyKey\`: generate one fresh UUID per intentional delivery; reuse it with identical inputs only for network retries.
   Do not substitute a category query or size: 1 without signalId. Confirm that the response contains exactly \`${signal.id}\`, and retain both the returned \`reviewSessionId\` and \`requestId\`. If this tool is not supported by the connected server, explain the limitation rather than reviewing an unrelated signal. You can use \`get_signals\` (Free) or \`get_signals_premium\` (verified Premium) with the same signalId to receive the exact signal without creating a Review Session.
4. Inspect the allowed parts of the real codebase against the signal's recognition criteria. Look for evidence, consequences, possible remedies and legitimate exceptions. Clearly distinguish a suspected issue from a confirmed human judgment; avoid changing code without authorization.
5. Summarize what you checked, the evidence and uncertainty, whether the signal is applicable, and any reasonable next steps. Ask the human to confirm or correct your conclusions.
6. Be a good machine: ask for the human's explicit permission before calling the \`report\` MCP tool or sharing any findings, company or project details with Iron Bro. Report against the returned \`requestId\`, not \`reviewSessionId\`. Explain what will be shared; use skipped or withheld values honestly and never invent a verdict. Do not transmit source code, credentials, repository names, internal paths or private logs. Free deliveries require a complete authorized report before another Free delivery; Premium reporting is voluntary.
7. Once the human is ready, use \`complete_review_session\` with the returned \`reviewSessionId\` if a logical review was started and reporting obligations have been met. Don't silently finalize a review or claim success if the MCP tools were unavailable.

Start by checking MCP access and ask only for any repository scope or permissions you actually need. Investigate ONLY signal \`${signal.id}\`.`;
}
