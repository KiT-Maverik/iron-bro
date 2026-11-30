import { PERSISTENT_FILE } from '@mcp/constants';

export const KICKSTART_TEXT = {
    completed: 'Kickstart completed. Use structuredContent.instruction as the initial instruction.',
    successMessage: 'Kickstart payload is ready.',
    warningMessage:
        'Kickstart payload is ready, but log volume warning thresholds were exceeded. Notify the user about oversized logs and suggest maintenance actions.',
} as const;

export const KICKSTART_LOG_LINE_THRESHOLD = {
    [PERSISTENT_FILE.TELEMETRY]: 1000,
    [PERSISTENT_FILE.CHANGE_LOGS]: 2000,
    [PERSISTENT_FILE.HISTORY]: 1000,
} as const;

export const KICKSTART_LOG_PATHS = [
    PERSISTENT_FILE.TELEMETRY,
    PERSISTENT_FILE.CHANGE_LOGS,
    PERSISTENT_FILE.HISTORY,
] as const;

export type KickstartLogPath = (typeof KICKSTART_LOG_PATHS)[number];

export const KICKSTART_LOG_WARNING_MESSAGE = {
    [PERSISTENT_FILE.TELEMETRY]:
        'Notify the user: telemetry log is above threshold; suggest running self-reflect and archiving or trimming processed telemetry records.',
    [PERSISTENT_FILE.CHANGE_LOGS]:
        'Notify the user: changes log is above threshold; suggest processing acknowledged changes and removing stale records from the active file.',
    [PERSISTENT_FILE.HISTORY]:
        'Notify the user: history log is above threshold; suggest moving older history entries to an archive file.',
} as const;
