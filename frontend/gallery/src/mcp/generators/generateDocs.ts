import { generateSummaries } from '@mcp/generators/summaries/summaries.generator';
import { generateCoverageDocs } from './coverage/coverage.generator';
import { generateContextDocs } from './context/contextDocs.generator';
import { generateInstructionDocs } from './instructions/instruction.generator';

const main = async (): Promise<void> => {
    await generateInstructionDocs();
    await generateContextDocs();
    await generateSummaries();
    await generateCoverageDocs();
};

main().catch((error) => {
    console.error('Failed to generate docs.');
    console.error(error);
    process.exit(1);
});
