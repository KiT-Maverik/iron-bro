/**
 * Fail-closed placeholder: tool logic is intentionally not wired to the DB or
 * authentication yet. Real handlers will replace these functions individually.
 */
export function unavailableToolResult(toolName: string) {
    return {
        isError: true as const,
        content: [
            {
                type: 'text' as const,
                text: `SERVICE_NOT_CONFIGURED: ${toolName} is not yet available. No data was read or changed.`,
            },
        ],
    };
}
