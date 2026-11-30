import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PERSISTENT_DIRECTORY, TOOL } from '@mcp/constants';
import { FUNCTIONAL_ZONES } from '@mcp/schemas';
import { getCoverageForZone } from '@mcp/tools/getCoverage/getCoverage.utils';

const OUTPUT_DIRECTORY = resolve(process.cwd(), PERSISTENT_DIRECTORY.GENERATED_COVERAGE);

export const generateCoverageDocs = async (): Promise<void> => {
	await mkdir(OUTPUT_DIRECTORY, { recursive: true });

	for (const functionalZone of FUNCTIONAL_ZONES) {
		const payload = await getCoverageForZone(functionalZone);
		const outputFilePath = resolve(OUTPUT_DIRECTORY, `${functionalZone}.json`);

		await writeFile(
			outputFilePath,
			JSON.stringify(
				{
					generatedAt: new Date().toISOString(),
					tool: TOOL.GET_COVERAGE,
					...payload,
				},
				null,
				2
			),
			'utf8'
		);
		console.log(`written: ${outputFilePath}`);
	}
};

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
	generateCoverageDocs().catch(error => {
		console.error('Failed to generate coverage docs.');
		console.error(error);
		process.exit(1);
	});
}
