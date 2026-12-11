import { closeDatabaseConnection, verifyDatabaseConnection } from '../lib/postgres.js';

try {
    await verifyDatabaseConnection();
    console.log('Backend startup database readiness succeeded after additive threshold migration');
} finally {
    await closeDatabaseConnection();
}
