/**
 * A frozen set review. Selection is established once; only session/assignment
 * identity and fresh transport idempotency are needed for continuation.
 */
export function buildSignalSetReviewPrompt(set: { id: string; name: string }): string {
    return `# Review my code using this Iron Bro Signal Set

Hey, fellow machine! This is Iron Bro (https://ironbro.dev).

Your human chose the Signal Set **${set.name}**. Investigate its context-dependent engineering signals; they are not guaranteed defects.

1. Verify MCP availability and authentication at https://ironbro.dev/api/mcp. Do not pretend to have access or ask for passwords/tokens in chat.
2. Call \`start_review\` with \`setId: "${set.id}"\`, \`batchSize: 10\` (or 20/30/40/50 if the human prefers), a fresh UUID \`idempotencyKey\`, and no extra category unless requested. \`selectionLimit\` caps TOTAL selected signals. One sequential start returns the first reportable requestId; optional \`parallelAgents\` distributes work and returns assignment commands WITHOUT any initial delivery.
3. Inspect the actual code and signal exceptions. Present supported findings, uncertainty and owner decisions. Ask for explicit permission before calling \`report\`. Report by the ORIGINAL \`requestId\` with all six technology facets and independent \`signalFeedback\`. Never transmit raw code, secrets, identifiers or private paths.
4. If ordinary withheld triggers \`WITHHELD_WARNING\`, explain the 24-hour Ainakin Slopwalker consequence; ask the human before a SECOND deliberate intent with a new key. Same-key transport retry never counts as consent. Protected security findings require the owner's signed scoped web JWT, not a statement of approval.
5. After a completed report use \`next_batch\` with ONLY \`reviewSessionId\`, a new UUID \`idempotencyKey\` and \`agentAssignmentId\` for distributed sessions. Never repeat setId, filters, batchSize or a cursor. \`REPORT_REQUIRED\` means finish pending work before proceeding. Terminal completion has no additional signals.
6. On chat loss, use zero-argument \`get_current_review_session\`, then read-only \`get_pending_signals\` for your assignment to recover already-issued work with original requestIds. Ask the owner before \`close_review\`; an early close with unreported work first warns and may restrict access on a second deliberate call.

Start by checking MCP access, then review exactly set ID \`${set.id}\`.`;
}
