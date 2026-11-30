import { existsSync, readFileSync } from 'node:fs';

import { PERSISTENT_FILE } from '@mcp/constants';
import { ContextType, type TelemetryLogsContext } from '@mcp/schemas/instruction';

const TELEMETRY_FILE_PATH = PERSISTENT_FILE.TELEMETRY;

const getTelemetryLogsContent = () => {
    if (!existsSync(TELEMETRY_FILE_PATH)) {
        return [];
    }

    return [
        {
            path: TELEMETRY_FILE_PATH,
            content: readFileSync(TELEMETRY_FILE_PATH, 'utf8'),
        },
    ];
};

export const TELEMETRY_LOGS_CONTEXT = {
    type: ContextType.TELEMETRY_LOGS,
    description:
        'Array of telemetry log entries sourced from the canonical persistent telemetry file where each entry contains the repository-relative path and raw file content.',
    get content() {
        return getTelemetryLogsContent();
    },
} satisfies TelemetryLogsContext;
