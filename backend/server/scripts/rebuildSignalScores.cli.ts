import { db, closeDatabaseConnection } from '../lib/postgres.js';
import { rebuildSignalScores } from '../services/mcp/signalScoring.service.js';

try {
    await rebuildSignalScores(db);
    console.log('Signal and Signal Set scores rebuilt.');
} finally {
    await closeDatabaseConnection();
}
