import type { ErrorLog } from './types.js';

export const logger = {
	sendReport: (module: string, error?: Error | string | unknown, context?: { stage?: string; details?: Record<string, unknown> }): void => {
		const log: ErrorLog = {
			module,
			error,
			context,
		};
		console.log('❌ Error Report:', log);
	},
} as const;
