import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

import { PERSISTENT_FILE } from '@mcp/constants';
import type { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import type { ServerTelemetryRecord, ToolTelemetryRecord } from '@mcp/schemas';

type ServerRuntimeState = {
    instructionTypes: INSTRUCTION_TYPE[];
};

type AppendServerTelemetryPayload = Omit<ServerTelemetryRecord, 'author' | 'timestamp'>;
type AppendToolTelemetryPayload = Omit<ToolTelemetryRecord, 'author' | 'timestamp'>;

let runtimeState: ServerRuntimeState = {
    instructionTypes: [],
};

export const initServerRuntime = async (): Promise<void> => {
    for (const path of [PERSISTENT_FILE.TELEMETRY, PERSISTENT_FILE.CHANGE_LOGS, PERSISTENT_FILE.HISTORY]) {
        await mkdir(dirname(path), { recursive: true });
        await appendFile(path, '', 'utf8');
    }

    startNewMcpSession();
};

export const startNewMcpSession = (): void => {
    runtimeState = {
        instructionTypes: [],
    };
};

export const isInstructionInScope = (instructionType: INSTRUCTION_TYPE): boolean => {
    return runtimeState.instructionTypes.includes(instructionType);
};

export const registerInstruction = (instructionType: INSTRUCTION_TYPE): void => {
    if (!runtimeState.instructionTypes.includes(instructionType)) {
        runtimeState.instructionTypes.push(instructionType);
    }
};

const writeTelemetry = async (record: ServerTelemetryRecord | ToolTelemetryRecord): Promise<void> => {
    await appendFile(PERSISTENT_FILE.TELEMETRY, `${JSON.stringify(record)}\n`, 'utf8');
};

export const appendServerTelemetry = async (payload: AppendServerTelemetryPayload): Promise<void> => {
    const telemetryRecord: ServerTelemetryRecord = {
        ...payload,
        author: 'server',
        timestamp: Date.now(),
    };

    await writeTelemetry(telemetryRecord);
};

export const appendToolTelemetry = async (payload: AppendToolTelemetryPayload): Promise<void> => {
    const telemetryRecord: ToolTelemetryRecord = {
        ...payload,
        author: 'tool',
        timestamp: Date.now(),
    };

    await writeTelemetry(telemetryRecord);
};
