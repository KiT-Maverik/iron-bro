import argon2 from 'argon2';

import { config } from '../config.js';

const applyPepper = (password: string): string => `${password}${config.passwordPepper}`;

export const hashPassword = async (password: string): Promise<string> =>
    await argon2.hash(applyPepper(password), {
        type: argon2.argon2id,
    });

export const verifyPassword = async (password: string, passwordHash: string): Promise<boolean> =>
    await argon2.verify(passwordHash, applyPepper(password));
