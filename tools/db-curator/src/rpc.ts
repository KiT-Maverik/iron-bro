/** Exact JSON-RPC wire payload, including pretty-printed tool content and wrapper. */
export const MAX_MCP_PAGE_RESPONSE_BYTES = 512 * 1024;

export function formatToolResponse(
    id: string | number | null,
    value: unknown,
    byteLimit?: number,
): string {
    const content = JSON.stringify(value, null, 2);
    const result = {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: content }] },
    };
    const payload = JSON.stringify(result) + '\n';
    if (byteLimit !== undefined && Buffer.byteLength(payload, 'utf8') > byteLimit)
        throw new Error('PAGE_TOO_LARGE: reduce limit or fields to fit the MCP response budget');
    return payload;
}
