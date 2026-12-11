import { purgeAccountKeyReceipts } from '../services/auth/accountKeys.service.js';
import { cleanupExpiredAuthenticationState } from '../services/auth/meatbagAuth.service.js';
import { closeDatabaseConnection } from '../lib/postgres.js';

try {
    await cleanupExpiredAuthenticationState();
    await purgeAccountKeyReceipts();
    console.log('Expired authentication state cleaned');
} finally {
    await closeDatabaseConnection();
}
