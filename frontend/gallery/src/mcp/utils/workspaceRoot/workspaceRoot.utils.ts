import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const resolveFallbackWorkspaceRoot = (): string => {
    const fallbackUrl = new URL('../../..', import.meta.url);

    if (fallbackUrl.protocol === 'file:') {
        return resolve(fileURLToPath(fallbackUrl));
    }

    return resolve(fallbackUrl.pathname);
};

const FALLBACK_WORKSPACE_ROOT = resolveFallbackWorkspaceRoot();

const WORKSPACE_ROOT_ENV_KEYS = ['MCP_WORKSPACE_ROOT', 'REPO_ROOT', 'WORKSPACE_ROOT'] as const;

const normalizeRoot = (value: string): string => (isAbsolute(value) ? resolve(value) : resolve(process.cwd(), value));

const readWorkspaceRootFromEnv = (): string | null => {
    for (const key of WORKSPACE_ROOT_ENV_KEYS) {
        const value = process.env[key]?.trim();

        if (value) {
            return normalizeRoot(value);
        }
    }

    return null;
};

export const getWorkspaceRoot = (): string => readWorkspaceRootFromEnv() ?? FALLBACK_WORKSPACE_ROOT;

export const resolveFromWorkspaceRoot = (...paths: string[]): string => resolve(getWorkspaceRoot(), ...paths);

export const resolveWorkspaceAwarePath = (inputPath: string): string =>
    isAbsolute(inputPath) ? resolve(inputPath) : resolveFromWorkspaceRoot(inputPath);
