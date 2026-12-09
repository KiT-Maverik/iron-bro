import { randomBytes, timingSafeEqual } from 'node:crypto';
import { argon2idAsync } from '@noble/hashes/argon2';
import { McpHttpError } from '../mcp/mcp.errors.js';

/** OWASP-grade Argon2id: 64 MiB, three passes, isolated per-password salt. */
export function validateNewPassword(password: string): void {
    const bytes = Buffer.byteLength(password, 'utf8');
    const common = ['passwordpassword', '123456789012', 'qwertyqwerty', 'ironbroironbro'];
    if (
        bytes < 12 ||
        bytes > 256 ||
        password.trim().length < 12 ||
        !/[A-Za-z]/.test(password) ||
        !/[^A-Za-z]/.test(password) ||
        common.includes(password.toLowerCase())
    )
        throw new McpHttpError(400, 'PASSWORD_WEAK', 'Use a longer, less predictable password (12–256 bytes)');
}
const options = { t: 3, m: 65536, p: 1, dkLen: 32, asyncTick: 20 };
let activeDerivations = 0;
async function derive(password: string, salt: Buffer) {
    // Each invocation needs 64 MiB. Reject overload rather than exhausting server memory.
    if (activeDerivations >= 4) throw new McpHttpError(503, 'AUTH_BUSY', 'Authentication temporarily busy');
    activeDerivations++;
    try {
        return Buffer.from(await argon2idAsync(new TextEncoder().encode(password), salt, options));
    } finally {
        activeDerivations--;
    }
}
export async function hashPassword(password: string): Promise<string> {
    validateNewPassword(password);
    const salt = randomBytes(16);
    const hash = await derive(password, salt);
    return '$argon2id$v=19$m=65536,t=3,p=1$' + salt.toString('base64') + '$' + hash.toString('base64');
}
export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
    const match = /^\$argon2id\$v=19\$m=65536,t=3,p=1\$([A-Za-z0-9+/]{22}==?)\$([A-Za-z0-9+/]{43}=?)$/.exec(encoded);
    if (!match) return false;
    const salt = Buffer.from(match[1], 'base64');
    const expected = Buffer.from(match[2], 'base64');
    if (salt.length !== 16 || expected.length !== 32) return false;
    const actual = await derive(password, salt);
    return timingSafeEqual(expected, actual);
}
