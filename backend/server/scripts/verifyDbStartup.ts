import { closeDatabaseConnection, verifyDatabaseConnection } from '../lib/postgres.js';

try {
    await verifyDatabaseConnection();
    console.log('Backend startup privacy contract verified');
} finally {
    await closeDatabaseConnection();
}
