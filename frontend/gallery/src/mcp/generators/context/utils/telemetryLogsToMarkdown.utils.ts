import type { TelemetryLogsContext } from '@mcp/schemas';

export const telemetryLogsToMarkdown = (object: TelemetryLogsContext): string[] =>
    object.content.flatMap((entry) => [`#### ${entry.path}`, '```md', entry.content, '```', '']).slice(0, -1);
