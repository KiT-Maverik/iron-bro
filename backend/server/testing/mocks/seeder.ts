import type { User, Artist, Publisher, Art, Product } from '@art/db/safe';

import { inArray } from 'drizzle-orm';
import { v5 as uuidv5 } from 'uuid';

import { userCredentialRecord } from '@auth/auth.schemas.js';
import { hashPassword } from '@auth/password.service.js';
import {
    ArtLikes_Table,
    Artists_Table,
    Arts_Table,
    AuthSessions_Table,
    Offers_Table,
    ProductLikes_Table,
    Products_Table,
    PropositionNotes_Table,
    Propositions_Table,
    Publishers_Table,
    UserCredentialRecords_Table,
    Users_Table,
} from '@art/db/restricted';
import { db } from '@lib/postgres.js';
import { artistTemplates, artTemplates, productTemplates, publisherTemplates, userTemplates } from '@mocks/templates';

const createMockUserEmail = (templateKey: string): string =>
    `${templateKey
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/_/g, '-')
        .toLowerCase()}@art.local`;

const seedNamespace = 'e6f3d43e-1518-4d55-a5ba-11d6b5c6ac4b';
const createSeedId = (kind: string, templateKey: string): string => uuidv5(`${kind}:${templateKey}`, seedNamespace);

const mockUserPassword = 'Test123!';

// Create seed IDs for all users FIRST
const userSeededIds = Object.fromEntries(
    Object.keys(userTemplates).map((templateKey) => [templateKey, createSeedId('user', templateKey)])
);

// Now create a map of user template to seed ID for lookup
const templateKeyToUserId = new Map(
    Object.entries(userSeededIds)
);

// Create the users with their assigned IDs
const users = Object.entries(userTemplates).map(([templateKey, mockUser]) => ({
    ...mockUser,
    id: userSeededIds[templateKey],
    email: createMockUserEmail(templateKey),
})) satisfies User[];

// The userIdMap maps undefined/old IDs to seed IDs (but since template users don't have IDs, this will be empty-ish)
const userIdMap = new Map(
    users.map((user, i) => {
        const templateKey = Object.keys(userTemplates)[i];
        return [userSeededIds[templateKey], userSeededIds[templateKey]];
    })
);

const artIdMap = new Map(Object.entries(artTemplates).map(([templateKey, mockArt]) => [mockArt.id, createSeedId('art', templateKey)]));

const remapUserId = (value: string | null | undefined): string | null | undefined => {
    if (!value) return value;
    // Check if it's a reference to a template key in the user maps
    // Otherwise return the value as-is
    return userIdMap.get(value) ?? value;
};

// Helper function to resolve user template references to seed IDs
const resolveUserReference = (userRef: string | null | undefined): string | undefined => {
    if (!userRef) return undefined;

    // First check if it's already a seed ID
    if (userSeededIds[userRef]) return userSeededIds[userRef];

    // Try to find a matching user template
    for (const userKey of Object.keys(userSeededIds)) {
        // Direct match
        if (userRef === userKey || userRef === userSeededIds[userKey]) {
            return userSeededIds[userKey];
        }
    }

    return userRef;
};

// For artists, we need to remap the template user ID to the seed ID
// The artist templates reference user template objects that don't have IDs
// So we need to figure out which user each artist belongs to
const artists = Object.entries(artistTemplates).map(([templateKey, mockArtist]) => {
    let userId = mockArtist.userId;

    // If userId is undefined or a placeholder, try to match it to a user template
    // by checking which user template's ID it equals
    if (!userId) {
        // Look through all user templates to find which one this artist references
        for (const [userKey, userTemplate] of Object.entries(userTemplates)) {
            // If the artist's userId matches this user template (by reference or by seed)
            // this is tricky because user template doesn't have an id
            // So let's use a heuristic: artist_Artist1 -> user_Artist1, etc.
            if (templateKey === `artist_${userKey}` || templateKey === `artist_${userKey.replace('user_', '')}`) {
                userId = userSeededIds[userKey];
                break;
            }
        }
    }

    // If still not found, just check the common naming pattern
    if (!userId) {
        const matches = templateKey.match(/artist_(.+)/);
        if (matches) {
            const userKeySuffix = matches[1];
            for (const userKey of Object.keys(userSeededIds)) {
                if (userKey.includes(userKeySuffix) || userKeySuffix.includes(userKey.replace('user_', ''))) {
                    userId = userSeededIds[userKey];
                    break;
                }
            }
        }
    }

    return {
        ...mockArtist,
        id: createSeedId('artist', templateKey),
        userId: userId,
        createdById: remapUserId(mockArtist.createdById) ?? mockArtist.createdById,
        modifiedById: remapUserId(mockArtist.modifiedById) ?? mockArtist.modifiedById,
    };
}) satisfies Artist[];
const publishers = Object.entries(publisherTemplates).map(([templateKey, mockPublisher]) => {
    let userId = mockPublisher.userId;

    // If userId is undefined or a placeholder, try to match it to a user template
    if (!userId) {
        // Look through all user templates to find which one this publisher references
        for (const [userKey, userTemplate] of Object.entries(userTemplates)) {
            // Check if this matches by pattern
            if (templateKey === `publisher_${userKey}` || templateKey === `publisher_${userKey.replace('user_', '')}`) {
                userId = userSeededIds[userKey];
                break;
            }
        }
    }

    // If still not found, use a heuristic based on naming
    if (!userId) {
        const matches = templateKey.match(/publisher_(.+)/);
        if (matches) {
            const userKeySuffix = matches[1];
            for (const userKey of Object.keys(userSeededIds)) {
                if (userKey.includes(userKeySuffix) || userKeySuffix.includes(userKey.replace('user_', ''))) {
                    userId = userSeededIds[userKey];
                    break;
                }
            }
        }
    }

    return {
        ...mockPublisher,
        id: createSeedId('publisher', templateKey),
        userId: userId,
        createdById: remapUserId(mockPublisher.createdById) ?? mockPublisher.createdById,
        modifiedById: remapUserId(mockPublisher.modifiedById) ?? mockPublisher.modifiedById,
    };
}) satisfies Publisher[];
const arts = Object.entries(artTemplates).map(([templateKey, mockArt]) => {
    // Resolve authorId and ownerId from user seeded IDs
    // The art template key will guide us: art_UserWithArts_1 -> user_WithArts
    let authorId = mockArt.authorId;
    let ownerId = mockArt.ownerId;

    // Try to infer from the template key if IDs are missing
    if (!authorId || !ownerId) {
        // Extract user reference from art template name
        // e.g., "art_UserWithArts_1" -> "WithArts"
        const matches = templateKey.match(/art_User([A-Za-z0-9_]+?)(?:_\d+)?$/);
        if (matches) {
            const userPattern = matches[1];
            // Find matching user in userSeededIds
            for (const userKey of Object.keys(userSeededIds)) {
                if (userKey.includes(userPattern)) {
                    if (!authorId) authorId = userSeededIds[userKey];
                    if (!ownerId) ownerId = userSeededIds[userKey];
                    break;
                }
            }
        }

        // Also check for Artist references
        if (!authorId || !ownerId) {
            const artistMatches = templateKey.match(/art_User([Oo]wns)_Artist(\d+)/);
            if (artistMatches) {
                // E.g., art_UserOwns_Artist1_1 -> find user_Owns and user_Artist1
                for (const userKey of Object.keys(userSeededIds)) {
                    if (!ownerId && userKey.includes('Owns')) {
                        ownerId = userSeededIds[userKey];
                    }
                    if (!authorId && userKey.includes('Artist')) {
                        authorId = userSeededIds[userKey];
                    }
                }
            }
        }
    }

    return {
        ...mockArt,
        id: artIdMap.get(mockArt.id) ?? createSeedId('art', templateKey),
        authorId: authorId || users[0]?.id, // fallback to first user
        ownerId: ownerId || users[0]?.id, // fallback to first user
        createdById: remapUserId(mockArt.createdById) ?? mockArt.createdById,
        modifiedById: remapUserId(mockArt.modifiedById) ?? mockArt.modifiedById,
    };
}) satisfies Art[];
const products = Object.entries(productTemplates).map(([templateKey, mockProduct]) => ({
    ...mockProduct,
    id: createSeedId('product', templateKey),
    artId: artIdMap.get(mockProduct.artId) ?? mockProduct.artId,
    createdById: remapUserId(mockProduct.createdById) ?? mockProduct.createdById,
    modifiedById: remapUserId(mockProduct.modifiedById) ?? mockProduct.modifiedById,
})) satisfies Product[];
const seededUserIds = new Set(users.map((user) => user.id));
const artsById = new Map(arts.map((art) => [art.id, art]));

const toDate = (value: Date | string | null | undefined): Date => {
    if (value instanceof Date) {
        return value;
    }

    if (typeof value === 'string') {
        return new Date(value);
    }

    return new Date();
};

const resolveAuditUserId = (candidate: string | null | undefined, fallback: string): string =>
    candidate && seededUserIds.has(candidate) ? candidate : fallback;

const clearAllSeedTables = async (): Promise<void> => {
    await db.transaction(async (tx) => {
        await tx.delete(PropositionNotes_Table);
        await tx.delete(Propositions_Table);
        await tx.delete(Offers_Table);
        await tx.delete(ProductLikes_Table);
        await tx.delete(Products_Table);
        await tx.delete(ArtLikes_Table);
        await tx.delete(Arts_Table);
        await tx.delete(Publishers_Table);
        await tx.delete(Artists_Table);
        await tx.delete(AuthSessions_Table);
        await tx.delete(UserCredentialRecords_Table);
        await tx.delete(Users_Table);
    });
};

const syncByKey = async <TItem>({
    items,
    readExistingKeys,
    keyOf,
    deleteMissing,
    upsert,
}: {
    items: TItem[];
    readExistingKeys: () => Promise<string[]>;
    keyOf: (item: TItem) => string;
    deleteMissing?: (keys: string[]) => Promise<void>;
    upsert: (item: TItem) => Promise<void>;
}): Promise<void> => {
    if (deleteMissing) {
        const existingKeys = await readExistingKeys();
        const nextKeySet = new Set(items.map(keyOf));
        const keysToDelete = existingKeys.filter((key) => !nextKeySet.has(key));

        if (keysToDelete.length > 0) {
            await deleteMissing(keysToDelete);
        }
    }

    for (const item of items) {
        await upsert(item);
    }
};

const syncUsers = async (items: User[], pruneMissing: boolean): Promise<void> => {
    await syncByKey({
        items,
        readExistingKeys: async () => (await db.select({ id: Users_Table.id }).from(Users_Table)).map((row) => row.id),
        keyOf: (item) => item.id,
        deleteMissing: pruneMissing
            ? async (keys) => {
                  await db.delete(Users_Table).where(inArray(Users_Table.id, keys));
              }
            : undefined,
        upsert: async (item) => {
            const createdById = resolveAuditUserId(item.createdById, item.id);
            const modifiedById = resolveAuditUserId(item.modifiedById, createdById);

            await db
                .insert(Users_Table)
                .values({
                    id: item.id,
                    displayName: item.displayName,
                    bio: item.bio,
                    email: item.email,
                    avatar: item.avatar,
                    coverImage: item.coverImage,
                    createdAt: toDate(item.createdAt),
                    createdById,
                    modifiedAt: toDate(item.modifiedAt),
                    modifiedById,
                })
                .onConflictDoUpdate({
                    target: Users_Table.id,
                    set: {
                        displayName: item.displayName,
                        bio: item.bio,
                        email: item.email,
                        avatar: item.avatar,
                        coverImage: item.coverImage,
                        createdAt: toDate(item.createdAt),
                        createdById,
                        modifiedAt: toDate(item.modifiedAt),
                        modifiedById,
                    },
                });
        },
    });
};

const syncUserCredentialRecords = async (
    items: Array<{ userId: string; passwordHash: string }>,
    pruneMissing: boolean,
): Promise<void> => {
    await syncByKey({
        items,
        readExistingKeys: async () =>
            (await db.select({ userId: UserCredentialRecords_Table.userId }).from(UserCredentialRecords_Table)).map(
                (row) => row.userId,
            ),
        keyOf: (item) => item.userId,
        deleteMissing: pruneMissing
            ? async (keys) => {
                  await db.delete(UserCredentialRecords_Table).where(inArray(UserCredentialRecords_Table.userId, keys));
              }
            : undefined,
        upsert: async (item) => {
            await db
                .insert(UserCredentialRecords_Table)
                .values(item)
                .onConflictDoUpdate({
                    target: UserCredentialRecords_Table.userId,
                    set: {
                        passwordHash: item.passwordHash,
                    },
                });
        },
    });
};

const syncArtists = async (items: Artist[], pruneMissing: boolean): Promise<void> => {
     // Validate that all artists have a userId
     const invalidArtists = items.filter(item => !item.userId);
     if (invalidArtists.length > 0) {
         throw new Error(
             `Found ${invalidArtists.length} artist(s) with missing userId: ${invalidArtists.map(a => a.id).join(', ')}`
         );
     }

     await syncByKey({
         items,
         readExistingKeys: async () => (await db.select({ id: Artists_Table.id }).from(Artists_Table)).map((row) => row.id),
         keyOf: (item) => item.id,
         deleteMissing: pruneMissing
             ? async (keys) => {
                   await db.delete(Artists_Table).where(inArray(Artists_Table.id, keys));
               }
             : undefined,
         upsert: async (item) => {
             if (!item.userId) {
                 throw new Error(`Artist ${item.id} has no userId`);
             }

             const createdById = resolveAuditUserId(item.createdById, item.userId);
             const modifiedById = resolveAuditUserId(item.modifiedById, createdById);

             await db
                 .insert(Artists_Table)
                 .values({
                     id: item.id,
                     userId: item.userId,
                     createdAt: toDate(item.createdAt),
                     createdById,
                     modifiedAt: toDate(item.modifiedAt),
                     modifiedById,
                 })
                 .onConflictDoUpdate({
                     target: Artists_Table.id,
                     set: {
                         userId: item.userId,
                         createdAt: toDate(item.createdAt),
                         createdById,
                         modifiedAt: toDate(item.modifiedAt),
                         modifiedById,
                     },
                 });
         },
     });
};

const syncPublishers = async (items: Publisher[], pruneMissing: boolean): Promise<void> => {
    await syncByKey({
        items,
        readExistingKeys: async () =>
            (await db.select({ id: Publishers_Table.id }).from(Publishers_Table)).map((row) => row.id),
        keyOf: (item) => item.id,
        deleteMissing: pruneMissing
            ? async (keys) => {
                  await db.delete(Publishers_Table).where(inArray(Publishers_Table.id, keys));
              }
            : undefined,
        upsert: async (item) => {
            const createdById = resolveAuditUserId(item.createdById, item.userId);
            const modifiedById = resolveAuditUserId(item.modifiedById, createdById);

            await db
                .insert(Publishers_Table)
                .values({
                    id: item.id,
                    userId: item.userId,
                    createdAt: toDate(item.createdAt),
                    createdById,
                    modifiedAt: toDate(item.modifiedAt),
                    modifiedById,
                })
                .onConflictDoUpdate({
                    target: Publishers_Table.id,
                    set: {
                        userId: item.userId,
                        createdAt: toDate(item.createdAt),
                        createdById,
                        modifiedAt: toDate(item.modifiedAt),
                        modifiedById,
                    },
                });
        },
    });
};

const syncArts = async (items: Art[], pruneMissing: boolean): Promise<void> => {
    await syncByKey({
        items,
        readExistingKeys: async () => (await db.select({ id: Arts_Table.id }).from(Arts_Table)).map((row) => row.id),
        keyOf: (item) => item.id,
        deleteMissing: pruneMissing
            ? async (keys) => {
                  await db.delete(Arts_Table).where(inArray(Arts_Table.id, keys));
              }
            : undefined,
        upsert: async (item) => {
            const createdById = resolveAuditUserId(item.createdById, item.authorId);
            const modifiedById = resolveAuditUserId(item.modifiedById, createdById);

            await db
                .insert(Arts_Table)
                .values({
                    id: item.id,
                    authorId: item.authorId,
                    ownerId: item.ownerId,
                    title: item.title,
                    description: item.description,
                    style: item.style,
                    tags: item.tags,
                    previewUrl: item.previewUrl,
                    published: item.published,
                    createdAt: toDate(item.createdAt),
                    createdById,
                    modifiedAt: toDate(item.modifiedAt),
                    modifiedById,
                })
                .onConflictDoUpdate({
                    target: Arts_Table.id,
                    set: {
                        authorId: item.authorId,
                        ownerId: item.ownerId,
                        title: item.title,
                        description: item.description,
                        style: item.style,
                        tags: item.tags,
                        previewUrl: item.previewUrl,
                        published: item.published,
                        createdAt: toDate(item.createdAt),
                        createdById,
                        modifiedAt: toDate(item.modifiedAt),
                        modifiedById,
                    },
                });
        },
    });
};

const syncProducts = async (items: Product[], pruneMissing: boolean): Promise<void> => {
    await syncByKey({
        items,
        readExistingKeys: async () =>
            (await db.select({ id: Products_Table.id }).from(Products_Table)).map((row) => row.id),
        keyOf: (item) => item.id,
        deleteMissing: pruneMissing
            ? async (keys) => {
                  await db.delete(Products_Table).where(inArray(Products_Table.id, keys));
              }
            : undefined,
        upsert: async (item) => {
            const art = artsById.get(item.artId);
            const fallbackUserId = art ? resolveAuditUserId(art.modifiedById, art.authorId) : users[0].id;
            const createdById = resolveAuditUserId(item.createdById, fallbackUserId);
            const modifiedById = resolveAuditUserId(item.modifiedById, createdById);

            await db
                .insert(Products_Table)
                .values({
                    id: item.id,
                    artId: item.artId,
                    title: item.title,
                    description: item.description,
                    productType: item.productType,
                    createdAt: toDate(item.createdAt),
                    createdById,
                    modifiedAt: toDate(item.modifiedAt),
                    modifiedById,
                })
                .onConflictDoUpdate({
                    target: Products_Table.id,
                    set: {
                        artId: item.artId,
                        title: item.title,
                        description: item.description,
                        productType: item.productType,
                        createdAt: toDate(item.createdAt),
                        createdById,
                        modifiedAt: toDate(item.modifiedAt),
                        modifiedById,
                    },
                });
        },
    });
};

const clearTableSelection = async (tableName: Exclude<SeedTableName, 'users' | 'userCredentialRecords' | 'artists' | 'publishers' | 'arts' | 'products'>): Promise<void> => {
    switch (tableName) {
        case 'authSessions':
            await db.delete(AuthSessions_Table);
            break;
        case 'offers':
            await db.delete(Offers_Table);
            break;
        case 'propositions':
            await db.delete(Propositions_Table);
            break;
        case 'propositionNotes':
            await db.delete(PropositionNotes_Table);
            break;
        case 'artLikes':
            await db.delete(ArtLikes_Table);
            break;
        case 'productLikes':
            await db.delete(ProductLikes_Table);
            break;
    }
};

const seedTableNames = [
    'users',
    'userCredentialRecords',
    'artists',
    'publishers',
    'arts',
    'offers',
    'propositions',
    'propositionNotes',
    'artLikes',
    'products',
    'productLikes',
    'authSessions',
] as const;

type SeedTableName = (typeof seedTableNames)[number];

export type SeedOptions = {
    reset?: boolean;
    tables?: SeedTableName[];
};

const parseSeedTables = (args: string[]): SeedTableName[] | undefined => {
    const tableArg = args.find((arg) => arg.startsWith('--tables='));
    if (!tableArg) {
        return undefined;
    }

    const value = tableArg.slice('--tables='.length);
    const selected = value
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .filter((name): name is SeedTableName => seedTableNames.includes(name as SeedTableName));

    if (!selected.length) {
        throw new Error(`Unknown --tables value: ${value}. Available tables: ${seedTableNames.join(', ')}`);
    }

    return selected;
};

const getSeedOptions = (args: string[]): SeedOptions => {
    const reset = !args.includes('--no-reset');
    const tables = parseSeedTables(args);

    return { reset, tables };
};

export const seedAll = async (options: SeedOptions = {}): Promise<Record<string, number>> => {
    const { reset = true, tables = [...seedTableNames] } = options;
    const pruneMissing = reset;

    const mockUserCredentials = await Promise.all(
        users.map(async (mockUser) =>
            userCredentialRecord.parse({
                passwordHash: await hashPassword(mockUserPassword),
                userId: mockUser.id,
            }),
        ),
    );

    if (reset) {
        await clearAllSeedTables();
    }

    // Drop and recreate materialized views to ensure they exist correctly
    try {
        console.log('Dropping old materialized views...');
        await db.execute('DROP MATERIALIZED VIEW IF EXISTS art_likes_count CASCADE');
        console.log('✓ art_likes_count view dropped');
    } catch (error) {
        console.warn('⚠ Could not drop art_likes_count:', (error as Error).message);
    }

    try {
        await db.execute('DROP MATERIALIZED VIEW IF EXISTS product_likes_count CASCADE');
        console.log('✓ product_likes_count view dropped');
    } catch (error) {
        console.warn('⚠ Could not drop product_likes_count:', (error as Error).message);
    }

    // Create fresh materialized views
    try {
        console.log('Creating art_likes_count materialized view...');
        await db.execute(
            'CREATE MATERIALIZED VIEW art_likes_count AS select "art_id", count("id") as "likes_count" from "art_likes" group by "art_likes"."art_id"'
        );
        console.log('✓ art_likes_count view created successfully');
    } catch (error) {
        console.error('✗ Error creating art_likes_count view:', (error as Error).message);
        throw error;
    }

    try {
        console.log('Creating product_likes_count materialized view...');
        await db.execute(
            'CREATE MATERIALIZED VIEW product_likes_count AS select "product_id", count("id") as "likes_count" from "product_likes" group by "product_likes"."product_id"'
        );
        console.log('✓ product_likes_count view created successfully');
    } catch (error) {
        console.error('✗ Error creating product_likes_count view:', (error as Error).message);
        throw error;
    }

    const counts: Record<string, number> = {};

    if (tables.includes('users')) {
        await syncUsers(users, pruneMissing);
        counts.users = users.length;
    }

    if (tables.includes('userCredentialRecords')) {
        await syncUserCredentialRecords(mockUserCredentials, pruneMissing);
        counts.userCredentialRecords = mockUserCredentials.length;
    }

    if (tables.includes('authSessions')) {
        await clearTableSelection('authSessions');
        counts.authSessions = 0;
    }

    if (tables.includes('artists')) {
        await syncArtists(artists, pruneMissing);
        counts.artists = artists.length;
    }

    if (tables.includes('publishers')) {
        await syncPublishers(publishers, pruneMissing);
        counts.publishers = publishers.length;
    }

    if (tables.includes('arts')) {
        await syncArts(arts, pruneMissing);
        counts.arts = arts.length;
    }

    if (tables.includes('offers')) {
        await clearTableSelection('offers');
        counts.offers = 0;
    }

    if (tables.includes('propositions')) {
        await clearTableSelection('propositions');
        counts.propositions = 0;
    }

    if (tables.includes('propositionNotes')) {
        await clearTableSelection('propositionNotes');
        counts.propositionNotes = 0;
    }

    if (tables.includes('artLikes')) {
        await clearTableSelection('artLikes');
        counts.artLikes = 0;
    }

    if (tables.includes('products')) {
        await syncProducts(products, pruneMissing);
        counts.products = products.length;
    }

    if (tables.includes('productLikes')) {
        await clearTableSelection('productLikes');
        counts.productLikes = 0;
    }

    // Refresh materialized views after data insertion
    await db.execute('REFRESH MATERIALIZED VIEW art_likes_count');
    await db.execute('REFRESH MATERIALIZED VIEW product_likes_count');

    console.log('Seeded mock PostgreSQL tables.');
    for (const [tableName, count] of Object.entries(counts)) {
        console.log(`- ${tableName}: ${count}`);
    }

    return counts;
};

if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);
    const options = getSeedOptions(args);

    seedAll(options).catch((error: unknown) => {
        console.error('Failed to seed mock PostgreSQL tables.');
        console.error(error);
        process.exitCode = 1;
    });
}
