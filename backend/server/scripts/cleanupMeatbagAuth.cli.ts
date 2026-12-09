import { cleanupExpiredAuthenticationState } from '../services/auth/meatbagAuth.service.js';
import { closeDatabaseConnection } from '../lib/postgres.js';

try {
    await cleanupExpiredAuthenticationState();
    console.log('Expired authentication state cleaned');
} finally {
    await closeDatabaseConnection();
}
