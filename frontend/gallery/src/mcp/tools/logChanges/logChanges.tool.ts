import { appendFile } from 'node:fs/promises';
import { PERSISTENT_FILE, POLICY, TOOL } from '@mcp/constants';
import type { ChangeLogRecord } from '@mcp/schemas';
import { ChangeLogRecord_Schema } from '@mcp/schemas';
import { createTool, createToolResponse } from '@mcp/utils';

// Legacy mechanism: kept for now, but may be deprecated after coverage-driven requirement engineering validation.
export const logChanges = createTool({
    name: TOOL.LOG_CHANGES,
    description: `Creates or appends a local log entry. Use this tool only when "${POLICY.CHANGE_LOGGING}" policy is active for the current instruction.`,
    inputSchemaAppendix: ChangeLogRecord_Schema.omit({ timestamp: true }).shape,
    execute: async ({ event, file, action }) => {
        const entry: ChangeLogRecord = {
            action,
            event,
            file,
            timestamp: Date.now(),
        };

        await appendFile(PERSISTENT_FILE.CHANGE_LOGS, `${JSON.stringify(entry)}\n`, 'utf8');

        return createToolResponse({
            status: 'success',
            message: `Changes logged`,
        });
    },
});
