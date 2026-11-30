export type ErrorLogContext = {
	/**
	 * Where in the validation/processing flow the error occurred
	 * e.g. 'validation', 'database', 'authorization', etc.
	 */
	stage?: string;

	/**
	 * Additional contextual information about the error
	 */
	details?: Record<string, unknown>;
};

export type ErrorLog = {
	/**
	 * Module where error occurred (e.g., 'routes/arts/getArt')
	 */
	module: string;

	/**
	 * The error object or error message
	 */
	error?: Error | string | unknown;

	/**
	 * Contextual information about where/when error occurred
	 */
	context?: ErrorLogContext;
};
