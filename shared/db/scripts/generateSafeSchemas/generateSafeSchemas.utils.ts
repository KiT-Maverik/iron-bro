import { mkdir, readdir, rm, writeFile, readFile } from 'node:fs/promises';

import * as restrictedSchemas from './unsafe-schemas';
import {
    buildGeneratedEntitySchemaFiles,
    getSchemaEntries,
    isGeneratedEntitySchemaFile,
    outputDir,
    resolveOutputFilePath,
} from './utils/output';

const schemaEntries = getSchemaEntries(restrictedSchemas);

const generatedFiles = buildGeneratedEntitySchemaFiles(schemaEntries);

await mkdir(outputDir, {
    recursive: true,
});

const existingFiles = await readdir(outputDir);

await Promise.all(
    existingFiles.filter(isGeneratedEntitySchemaFile).map((fileName) =>
        rm(resolveOutputFilePath(fileName), {
            force: true,
        }),
    ),
);

await Promise.all(
    generatedFiles.map(({ fileName, content }) => writeFile(resolveOutputFilePath(fileName), content, 'utf8')),
);

// Post-process generated files to replace satisfies placeholders
await Promise.all(
    generatedFiles.map(async ({ fileName, satisfyTypes }) => {
        if (!satisfyTypes || Object.keys(satisfyTypes).length === 0) {
            return;
        }

        const filePath = resolveOutputFilePath(fileName);
        let fileContent = await readFile(filePath, 'utf8');

        for (const [schemaName, satisfyType] of Object.entries(satisfyTypes)) {
            // Replace placeholder: }) // @satisfies<TYPE>\n    ; with }) satisfies ZodType<TYPE>;
            const placeholder = `}) // @satisfies<${satisfyType}>\n    ;`;
            const satisfiesClause = `}) satisfies ZodType<${satisfyType}>;`;
            fileContent = fileContent.replace(placeholder, satisfiesClause);
        }

        await writeFile(filePath, fileContent, 'utf8');
    }),
);

console.log(`Generated ${schemaEntries.length} standalone Zod schemas.`);

console.log(`Wrote ${generatedFiles.length} generated schema files to ${outputDir}`);
