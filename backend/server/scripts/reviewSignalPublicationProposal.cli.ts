import { closeDatabaseConnection } from '../lib/postgres.js';
import { reviewSignalPublicationProposal } from '../services/mcp/signalPublicationProposal.service.js';

/** Operator-only CLI: execute with backend DATABASE_URL, never expose as an HTTP/MCP route. */
const [id, decision] = process.argv.slice(2);
try {
    if (!id || !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/.test(id) || !['approved', 'rejected'].includes(decision ?? '')) {
        throw new Error(
            'Usage: tsx scripts/reviewSignalPublicationProposal.cli.ts <proposal-uuid> <approved|rejected>',
        );
    }
    const result = await reviewSignalPublicationProposal(id, decision as 'approved' | 'rejected');
    console.log(JSON.stringify(result));
} finally {
    await closeDatabaseConnection();
}
