import { randomUUID } from 'node:crypto';

import { and, eq, isNull, ne, sql } from 'drizzle-orm';

import type { Login_RequestPayload, Register_RequestPayload } from '@art/contracts';
import { authEmail } from '@art/contracts';
import type { AuthSession_Select, User_Select, UserCredentialRecord_Select } from '@art/db/safe';
import { AuthSessions_Table, UserCredentialRecords_Table, Users_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error } from '@services';

import { hashPassword, verifyPassword } from '@auth/password.service.js';
import { hashRefreshToken, issueAccessToken, issueRefreshToken, verifyRefreshToken } from '@auth/token.service.js';
import { config } from '../config.js';

const computeExpiryDate = (ttlSeconds: number): Date => new Date(Date.now() + ttlSeconds * 1000);

const normalizeEmail = (email: string): string => authEmail.parse(email.trim().toLowerCase());

const userPublicSelection = {
    id: Users_Table.id,
    displayName: Users_Table.displayName,
    bio: Users_Table.bio,
    avatar: Users_Table.avatar,
    coverImage: Users_Table.coverImage,
    createdAt: Users_Table.createdAt,
    createdById: Users_Table.createdById,
    modifiedAt: Users_Table.modifiedAt,
    modifiedById: Users_Table.modifiedById,
};

type PublicUser = Omit<User_Select, 'email'>;

const toPublicUser = (user: User_Select): PublicUser => ({
    id: user.id,
    displayName: user.displayName,
    bio: user.bio,
    avatar: user.avatar,
    coverImage: user.coverImage,
    createdAt: user.createdAt,
    createdById: user.createdById,
    modifiedAt: user.modifiedAt,
    modifiedById: user.modifiedById,
});

const findCredentialByUserId = async (userId: string): Promise<UserCredentialRecord_Select | undefined> => {
    const [existingCredential] = await db
        .select()
        .from(UserCredentialRecords_Table)
        .where(eq(UserCredentialRecords_Table.userId, userId))
        .limit(1);

    return existingCredential;
};

const findUserById = async (userId: string): Promise<User_Select | undefined> => {
    const [existingUser] = await db.select().from(Users_Table).where(eq(Users_Table.id, userId)).limit(1);

    return existingUser;
};

const findPublicUserById = async (userId: string): Promise<PublicUser | undefined> => {
    const [existingUser] = await db
        .select(userPublicSelection)
        .from(Users_Table)
        .where(eq(Users_Table.id, userId))
        .limit(1);

    return existingUser;
};

const findUserByEmail = async (email: string): Promise<User_Select | undefined> => {
    const [existingUser] = await db
        .select()
        .from(Users_Table)
        .where(sql`lower(${Users_Table.email}) = ${email}`)
        .limit(1);

    return existingUser;
};

const createSessionTokens = async (userId: string) => {
    const sessionId = randomUUID();
    const refreshToken = await issueRefreshToken({ sessionId, userId });
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const accessToken = await issueAccessToken({ sessionId, userId });

    const [session] = await db
        .insert(AuthSessions_Table)
        .values({
            id: sessionId,
            userId,
            refreshTokenHash,
            expiresAt: computeExpiryDate(config.refreshTokenTtlSeconds),
        })
        .returning();

    if (!session) {
        return error.server('genericServer', 'auth/auth.service').throw();
    }

    return {
        accessToken,
        refreshToken,
        session,
    } as const;
};

const revokeSessionById = async (sessionId: string): Promise<void> => {
    await db
        .update(AuthSessions_Table)
        .set({
            revokedAt: new Date(),
        })
        .where(eq(AuthSessions_Table.id, sessionId));
};

const revokeOtherSessionsForUser = async (userId: string, keepSessionId: string): Promise<void> => {
    await db
        .update(AuthSessions_Table)
        .set({
            revokedAt: new Date(),
        })
        .where(
            and(
                eq(AuthSessions_Table.userId, userId),
                ne(AuthSessions_Table.id, keepSessionId),
                isNull(AuthSessions_Table.revokedAt),
            ),
        );
};

const persistUserAndCredential = async (payload: Register_RequestPayload & { email: string }): Promise<User_Select> => {
    const userId = randomUUID();

    const [createdUser] = await db.transaction(async (tx) => {
        const [insertedUser] = await tx
            .insert(Users_Table)
            .values({
                id: userId,
                displayName: payload.displayName,
                bio: '',
                email: payload.email,
                avatar: payload.avatar,
                coverImage: payload.coverImage,
                createdById: userId,
                modifiedById: userId,
            })
            .returning();

        if (!insertedUser) {
            return error.server('genericServer', 'auth/auth.service').throw();
        }

        await tx.insert(UserCredentialRecords_Table).values({
            userId,
            passwordHash: await hashPassword(payload.password),
        });

        return [insertedUser] as const;
    });

    return createdUser;
};

const assertActiveSession = (session: AuthSession_Select | undefined): AuthSession_Select => {
    if (!session || session.revokedAt || session.expiresAt.getTime() <= Date.now()) {
        return error.basic('unauthorized', 'auth/auth.service').throw();
    }

    return session;
};

export const registerUser = async (payload: Register_RequestPayload) => {
    const email = normalizeEmail(payload.email);
    const existingUser = await findUserByEmail(email);

    if (existingUser) {
        return error.basic('conflict', 'auth/auth.service').throw();
    }

    const createdUser = await persistUserAndCredential({
        ...payload,
        email,
    });

    const { accessToken, refreshToken } = await createSessionTokens(createdUser.id);

    return {
        accessToken,
        refreshToken,
        user: toPublicUser(createdUser),
    } as const;
};

export const loginUser = async (payload: Login_RequestPayload) => {
    const email = normalizeEmail(payload.email);
    const existingUser = await findUserByEmail(email);
    const credential = existingUser ? await findCredentialByUserId(existingUser.id) : undefined;

    if (!existingUser || !credential || !(await verifyPassword(payload.password, credential.passwordHash))) {
        return error.basic('unauthorized', 'auth/auth.service').throw();
    }

    const { accessToken, refreshToken } = await createSessionTokens(existingUser.id);

    return {
        accessToken,
        refreshToken,
        user: toPublicUser(existingUser),
    } as const;
};

export const refreshUserSession = async (refreshToken: string) => {
    const verifiedToken = await verifyRefreshToken(refreshToken);

    const [currentSession] = await db
        .select()
        .from(AuthSessions_Table)
        .where(eq(AuthSessions_Table.id, verifiedToken.sessionId))
        .limit(1);

    const activeSession = assertActiveSession(currentSession);

    if (activeSession.userId !== verifiedToken.userId) {
        return error.basic('unauthorized', 'auth/auth.service').throw();
    }

    if (activeSession.refreshTokenHash !== hashRefreshToken(refreshToken)) {
        return error.basic('unauthorized', 'auth/auth.service').throw();
    }

    const nextRefreshToken = await issueRefreshToken({
        sessionId: activeSession.id,
        userId: activeSession.userId,
    });

    const nextAccessToken = await issueAccessToken({
        sessionId: activeSession.id,
        userId: activeSession.userId,
    });

    await db
        .update(AuthSessions_Table)
        .set({
            expiresAt: computeExpiryDate(config.refreshTokenTtlSeconds),
            refreshTokenHash: hashRefreshToken(nextRefreshToken),
            rotatedAt: new Date(),
        })
        .where(eq(AuthSessions_Table.id, activeSession.id));

    return {
        accessToken: nextAccessToken,
        refreshToken: nextRefreshToken,
    } as const;
};

export const logoutUserSession = async (refreshToken: string | null): Promise<void> => {
    if (!refreshToken) {
        return;
    }

    try {
        const verifiedToken = await verifyRefreshToken(refreshToken);
        await revokeSessionById(verifiedToken.sessionId);
    } catch {
        return;
    }
};

export const getCurrentUserById = async (userId: string): Promise<PublicUser> => {
    const existingUser = await findPublicUserById(userId);

    if (!existingUser) {
        return error.basic('notFound', 'auth/auth.service').throw();
    }

    return existingUser;
};

type ChangeUserPasswordPayload = {
    userId: string;
    sessionId: string;
    oldPassword: string;
    newPassword: string;
};

export const changeUserPassword = async ({
    userId,
    sessionId,
    oldPassword,
    newPassword,
}: ChangeUserPasswordPayload) => {
    const existingUser = await findUserById(userId);

    if (!existingUser) {
        return error.basic('notFound', 'auth/auth.service').throw();
    }

    const existingCredential = await findCredentialByUserId(userId);

    if (!existingCredential) {
        return error.basic('notFound', 'auth/auth.service').throw();
    }

    const isOldPasswordValid = await verifyPassword(oldPassword, existingCredential.passwordHash);

    if (!isOldPasswordValid) {
        return error.basic('unauthorized', 'auth/auth.service').throw();
    }

    if (oldPassword === newPassword) {
        return error.basic('invalidPayload', 'auth/auth.service').throw();
    }

    await db
        .update(UserCredentialRecords_Table)
        .set({
            passwordHash: await hashPassword(newPassword),
        })
        .where(eq(UserCredentialRecords_Table.userId, userId));

    await revokeOtherSessionsForUser(userId, sessionId);

    return {
        success: true,
    } as const;
};
