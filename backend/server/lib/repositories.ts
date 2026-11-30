import { inArray } from 'drizzle-orm';
import type { SQLWrapper } from 'drizzle-orm';
import {
    artSchema,
    artLikeSchema,
    type Art,
    type ArtLike,
    type Artist,
    offerSchema,
    type Offer,
    productLikeSchema,
    type Product,
    type ProductLike,
    type Publisher,
    userSchema,
    type User,
} from '@art/db/safe';
import {
    artLikes,
    artists,
    arts,
    authSessions,
    offers,
    productLikes,
    products,
    propositionNotes,
    propositions,
    publishers,
    userCredentialRecords,
    users,
} from '@art/db/restricted';
import { proposition, type Proposition, propositionNote, type PropositionNote } from '@art/contracts';

import {
    authSessionRecord,
    type AuthSessionRecord,
    userCredentialRecord,
    type UserCredentialRecord,
} from '@auth/auth.schemas.js';
import { db } from './postgres.js';

interface Repository<TItem> {
    readAll: () => Promise<TItem[]>;
    writeAll: (items: TItem[]) => Promise<void>;
}

const toIsoString = (value: Date | null | undefined): string | null => (value ? value.toISOString() : null);

const toDate = (value: string | null | undefined): Date | null => (value ? new Date(value) : null);

const parseJsonArray = (value: string): string[] => JSON.parse(value) as string[];
const stringifyJsonArray = (value: string[]): string => JSON.stringify(value);

type SyncTableOptions<TItem, TInsert> = {
    items: TItem[];
    table: SQLWrapper;
    keyColumn: SQLWrapper;
    keyOf: (item: TItem) => string;
    readExistingKeys: () => Promise<string[]>;
    toInsert: (item: TItem) => TInsert;
    toUpdate: (insertRow: TInsert) => Record<string, unknown>;
};

const syncTable = async <TItem, TInsert>({
    items,
    table,
    keyColumn,
    keyOf,
    readExistingKeys,
    toInsert,
    toUpdate,
}: SyncTableOptions<TItem, TInsert>): Promise<void> => {
    const existingKeys = await readExistingKeys();
    const nextKeySet = new Set(items.map(keyOf));
    const keysToDelete = existingKeys.filter((key) => !nextKeySet.has(key));

    await db.transaction(async (tx) => {
        if (keysToDelete.length > 0) {
            await tx.delete(table as never).where(inArray(keyColumn as never, keysToDelete));
        }

        for (const item of items) {
            const insertRow = toInsert(item);
            await tx
                .insert(table as never)
                .values(insertRow as never)
                .onConflictDoUpdate({
                    target: keyColumn as never,
                    set: toUpdate(insertRow) as never,
                });
        }
    });
};

const createRepository = <TRow, TItem, TInsert>(options: {
    readRows: () => Promise<TRow[]>;
    mapRow: (row: TRow) => TItem;
    syncRows: (items: TItem[]) => Promise<void>;
}): Repository<TItem> => ({
    readAll: async () => (await options.readRows()).map(options.mapRow),
    writeAll: options.syncRows,
});

const mapUserRow = (row: typeof users.$inferSelect): User =>
    userSchema.parse({
        id: row.id,
        displayName: row.displayName,
        bio: row.bio,
        email: row.email,
        avatar: row.avatar,
        coverImage: row.coverImage,
        createdAt: toIsoString(row.createdAt),
        createdBy: row.createdBy,
        createdById: row.createdById,
        modifiedAt: toIsoString(row.modifiedAt),
        modifiedBy: row.modifiedBy,
        modifiedById: row.modifiedById,
    });

export const usersRepository = createRepository({
    readRows: () => db.select().from(users),
    mapRow: mapUserRow,
    syncRows: async (items: User[]) => {
        await syncTable({
            items,
            table: users,
            keyColumn: users.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () => (await db.select({ id: users.id }).from(users)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                displayName: item.displayName,
                bio: item.bio ?? null,
                email: item.email ?? null,
                avatar: item.avatar ?? null,
                coverImage: item.coverImage ?? null,
                createdAt: toDate(item.createdAt),
                createdBy: item.createdBy ?? null,
                createdById: item.createdById ?? null,
                modifiedAt: toDate(item.modifiedAt),
                modifiedBy: item.modifiedBy ?? null,
                modifiedById: item.modifiedById ?? null,
            }),
            toUpdate: ({
                displayName,
                bio,
                email,
                avatar,
                coverImage,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }) => ({
                displayName,
                bio,
                email,
                avatar,
                coverImage,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }),
        });
    },
});

export const artistsRepository = createRepository({
    readRows: () => db.select().from(artists),
    mapRow: (row) => ({ id: row.id, userId: row.userId }),
    syncRows: async (items: Artist[]) => {
        await syncTable({
            items,
            table: artists,
            keyColumn: artists.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () => (await db.select({ id: artists.id }).from(artists)).map((row) => row.id),
            toInsert: (item) => ({ id: item.id, userId: item.userId }),
            toUpdate: ({ userId }) => ({ userId }),
        });
    },
});

export const publishersRepository = createRepository({
    readRows: () => db.select().from(publishers),
    mapRow: (row) => ({ id: row.id, userId: row.userId }),
    syncRows: async (items: Publisher[]) => {
        await syncTable({
            items,
            table: publishers,
            keyColumn: publishers.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () =>
                (await db.select({ id: publishers.id }).from(publishers)).map((row) => row.id),
            toInsert: (item) => ({ id: item.id, userId: item.userId }),
            toUpdate: ({ userId }) => ({ userId }),
        });
    },
});

export const artsRepository = createRepository({
    readRows: () => db.select().from(arts),
    mapRow: (row) =>
        artSchema.parse({
            id: row.id,
            authorId: row.authorId,
            ownerId: row.ownerId,
            title: row.title,
            description: row.description,
            style: parseJsonArray(row.style),
            tags: parseJsonArray(row.tags),
            previewUrl: row.previewUrl,
            published: row.published,
            createdAt: toIsoString(row.createdAt),
            createdBy: row.createdBy,
            createdById: row.createdById,
            modifiedAt: toIsoString(row.modifiedAt),
            modifiedBy: row.modifiedBy,
            modifiedById: row.modifiedById,
        }),
    syncRows: async (items: Art[]) => {
        await syncTable({
            items,
            table: arts,
            keyColumn: arts.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () => (await db.select({ id: arts.id }).from(arts)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                authorId: item.authorId,
                ownerId: item.ownerId,
                title: item.title,
                description: item.description,
                style: stringifyJsonArray(item.style),
                tags: stringifyJsonArray(item.tags),
                previewUrl: item.previewUrl,
                published: item.published,
                createdAt: toDate(item.createdAt),
                createdBy: item.createdBy ?? null,
                createdById: item.createdById ?? null,
                modifiedAt: toDate(item.modifiedAt),
                modifiedBy: item.modifiedBy ?? null,
                modifiedById: item.modifiedById ?? null,
            }),
            toUpdate: ({
                authorId,
                ownerId,
                title,
                description,
                style,
                tags,
                previewUrl,
                published,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }) => ({
                authorId,
                ownerId,
                title,
                description,
                style,
                tags,
                previewUrl,
                published,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }),
        });
    },
});

export const offersRepository = createRepository({
    readRows: () => db.select().from(offers),
    mapRow: (row) =>
        offerSchema.parse({
            offerId: row.offerId,
            artId: row.artId,
            title: row.title,
            description: row.description,
            type: row.type,
            validFrom: toIsoString(row.validFrom),
            validTo: toIsoString(row.validTo),
            exclusive: row.exclusive,
            sealed: row.sealed,
            published: row.published,
            createdAt: toIsoString(row.createdAt),
            createdBy: row.createdBy,
            createdById: row.createdById,
            modifiedAt: toIsoString(row.modifiedAt),
            modifiedBy: row.modifiedBy,
            modifiedById: row.modifiedById,
        }),
    syncRows: async (items: Offer[]) => {
        await syncTable({
            items,
            table: offers,
            keyColumn: offers.offerId,
            keyOf: (item) => item.offerId,
            readExistingKeys: async () =>
                (await db.select({ offerId: offers.offerId }).from(offers)).map((row) => row.offerId),
            toInsert: (item) => ({
                offerId: item.offerId,
                artId: item.artId,
                title: item.title,
                description: item.description,
                type: item.type,
                validFrom: toDate(item.validFrom),
                validTo: toDate(item.validTo),
                exclusive: item.exclusive,
                sealed: item.sealed,
                published: item.published,
                createdAt: toDate(item.createdAt),
                createdBy: item.createdBy ?? null,
                createdById: item.createdById ?? null,
                modifiedAt: toDate(item.modifiedAt),
                modifiedBy: item.modifiedBy ?? null,
                modifiedById: item.modifiedById ?? null,
            }),
            toUpdate: ({
                artId,
                title,
                description,
                type,
                validFrom,
                validTo,
                exclusive,
                sealed,
                published,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }) => ({
                artId,
                title,
                description,
                type,
                validFrom,
                validTo,
                exclusive,
                sealed,
                published,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }),
        });
    },
});

export const productsRepository = createRepository({
    readRows: () => db.select().from(products),
    mapRow: (row) => ({
        id: row.id,
        artId: row.artId,
        title: row.title,
        description: row.description,
        productType: row.productType,
    }),
    syncRows: async (items: Product[]) => {
        await syncTable({
            items,
            table: products,
            keyColumn: products.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () => (await db.select({ id: products.id }).from(products)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                artId: item.artId,
                title: item.title,
                description: item.description,
                productType: item.productType,
            }),
            toUpdate: ({ artId, title, description, productType }) => ({ artId, title, description, productType }),
        });
    },
});

export const artLikesRepository = createRepository({
    readRows: () => db.select().from(artLikes),
    mapRow: (row) =>
        artLikeSchema.parse({
            id: row.id,
            userId: row.userId,
            artId: row.artId,
            createdAt: row.createdAt.toISOString(),
        }),
    syncRows: async (items: ArtLike[]) => {
        await syncTable({
            items,
            table: artLikes,
            keyColumn: artLikes.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () => (await db.select({ id: artLikes.id }).from(artLikes)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                userId: item.userId,
                artId: item.artId,
                createdAt: new Date(item.createdAt),
            }),
            toUpdate: ({ userId, artId, createdAt }) => ({ userId, artId, createdAt }),
        });
    },
});

export const productLikesRepository = createRepository({
    readRows: () => db.select().from(productLikes),
    mapRow: (row) =>
        productLikeSchema.parse({
            id: row.id,
            userId: row.userId,
            productId: row.productId,
            createdAt: row.createdAt.toISOString(),
        }),
    syncRows: async (items: ProductLike[]) => {
        await syncTable({
            items,
            table: productLikes,
            keyColumn: productLikes.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () =>
                (await db.select({ id: productLikes.id }).from(productLikes)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                userId: item.userId,
                productId: item.productId,
                createdAt: new Date(item.createdAt),
            }),
            toUpdate: ({ userId, productId, createdAt }) => ({ userId, productId, createdAt }),
        });
    },
});

export const userCredentialsRepository = createRepository({
    readRows: () => db.select().from(userCredentialRecords),
    mapRow: (row) =>
        userCredentialRecord.parse({
            userId: row.userId,
            passwordHash: row.passwordHash,
        }),
    syncRows: async (items: UserCredentialRecord[]) => {
        await syncTable({
            items,
            table: userCredentialRecords,
            keyColumn: userCredentialRecords.userId,
            keyOf: (item) => item.userId,
            readExistingKeys: async () =>
                (await db.select({ userId: userCredentialRecords.userId }).from(userCredentialRecords)).map(
                    (row) => row.userId,
                ),
            toInsert: (item) => ({ userId: item.userId, passwordHash: item.passwordHash }),
            toUpdate: ({ passwordHash }) => ({ passwordHash }),
        });
    },
});

export const authSessionsRepository = createRepository({
    readRows: () => db.select().from(authSessions),
    mapRow: (row) =>
        authSessionRecord.parse({
            id: row.id,
            userId: row.userId,
            refreshTokenHash: row.refreshTokenHash,
            createdOn: row.createdOn.toISOString(),
            expiresOn: row.expiresOn.toISOString(),
            rotatedOn: toIsoString(row.rotatedOn),
            revokedOn: toIsoString(row.revokedOn),
        }),
    syncRows: async (items: AuthSessionRecord[]) => {
        await syncTable({
            items,
            table: authSessions,
            keyColumn: authSessions.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () =>
                (await db.select({ id: authSessions.id }).from(authSessions)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                userId: item.userId,
                refreshTokenHash: item.refreshTokenHash,
                createdOn: new Date(item.createdOn),
                expiresOn: new Date(item.expiresOn),
                rotatedOn: toDate(item.rotatedOn),
                revokedOn: toDate(item.revokedOn),
            }),
            toUpdate: ({ userId, refreshTokenHash, createdOn, expiresOn, rotatedOn, revokedOn }) => ({
                userId,
                refreshTokenHash,
                createdOn,
                expiresOn,
                rotatedOn,
                revokedOn,
            }),
        });
    },
});

export const propositionsRepository = createRepository({
    readRows: () => db.select().from(propositions),
    mapRow: (row) =>
        proposition.parse({
            id: row.id,
            offer: row.offer,
            author: row.author,
            pages: row.pages,
            arts: row.arts,
            products: row.products,
            status: row.status,
            createdAt: toIsoString(row.createdAt),
            createdBy: row.createdBy,
            createdById: row.createdById,
            modifiedAt: toIsoString(row.modifiedAt),
            modifiedBy: row.modifiedBy,
            modifiedById: row.modifiedById,
        }),
    syncRows: async (items: Proposition[]) => {
        await syncTable({
            items,
            table: propositions,
            keyColumn: propositions.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () =>
                (await db.select({ id: propositions.id }).from(propositions)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                offer: item.offer,
                author: item.author,
                pages: item.pages,
                arts: item.arts,
                products: item.products,
                status: item.status,
                createdAt: toDate(item.createdAt),
                createdBy: item.createdBy ?? null,
                createdById: item.createdById ?? null,
                modifiedAt: toDate(item.modifiedAt),
                modifiedBy: item.modifiedBy ?? null,
                modifiedById: item.modifiedById ?? null,
            }),
            toUpdate: ({
                offer,
                author,
                pages,
                arts,
                products,
                status,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }) => ({
                offer,
                author,
                pages,
                arts,
                products,
                status,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }),
        });
    },
});

export const propositionNotesRepository = createRepository({
    readRows: () => db.select().from(propositionNotes),
    mapRow: (row) =>
        propositionNote.parse({
            id: row.id,
            propositionId: row.propositionId,
            message: row.message,
            createdAt: toIsoString(row.createdAt),
            createdBy: row.createdBy,
            createdById: row.createdById,
            modifiedAt: toIsoString(row.modifiedAt),
            modifiedBy: row.modifiedBy,
            modifiedById: row.modifiedById,
        }),
    syncRows: async (items: PropositionNote[]) => {
        await syncTable({
            items,
            table: propositionNotes,
            keyColumn: propositionNotes.id,
            keyOf: (item) => item.id,
            readExistingKeys: async () =>
                (await db.select({ id: propositionNotes.id }).from(propositionNotes)).map((row) => row.id),
            toInsert: (item) => ({
                id: item.id,
                propositionId: item.propositionId,
                message: item.message,
                createdAt: toDate(item.createdAt),
                createdBy: item.createdBy ?? null,
                createdById: item.createdById ?? null,
                modifiedAt: toDate(item.modifiedAt),
                modifiedBy: item.modifiedBy ?? null,
                modifiedById: item.modifiedById ?? null,
            }),
            toUpdate: ({
                propositionId,
                message,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }) => ({
                propositionId,
                message,
                createdAt,
                createdBy,
                createdById,
                modifiedAt,
                modifiedBy,
                modifiedById,
            }),
        });
    },
});

export const resetRepositories = async (): Promise<void> => {
    await propositionNotesRepository.writeAll([]);
    await propositionsRepository.writeAll([]);
    await authSessionsRepository.writeAll([]);
    await artLikesRepository.writeAll([]);
    await productLikesRepository.writeAll([]);
    await userCredentialsRepository.writeAll([]);
    await offersRepository.writeAll([]);
    await productsRepository.writeAll([]);
    await artsRepository.writeAll([]);
    await artistsRepository.writeAll([]);
    await publishersRepository.writeAll([]);
    await usersRepository.writeAll([]);
};
