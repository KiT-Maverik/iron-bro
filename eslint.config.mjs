import { globalIgnores } from 'eslint/config';

export default [
	globalIgnores([
		'backend/**',
		'frontend/**',
		'shared/**',
		'node_modules/**',
		'dist/**',
	]),
];

