import { artsFactory } from '@art/factories';

import { user_Artist1, user_Artist2, user_BidsArts, user_NotPublishesArts, user_Owns, user_WithArts } from './users.js';

export const art_UserWithArts_1 = artsFactory.make({
    authorId: user_WithArts.id,
    description: 'Published art one created by the user with arts for regular gallery listings.',
    ownerId: user_WithArts.id,
    previewUrl: 'https://placehold.co/600x600/1D4ED8/FFFFFF?text=User+With+Arts+1',
    published: true,
    style: ['minimalism', 'modern'],
    tags: ['user-with-arts', 'published', 'gallery'],
    title: 'User With Arts Piece 1',
});

export const art_UserWithArts_2 = artsFactory.make({
    authorId: user_WithArts.id,
    description: 'Published art two created by the user with arts and ready for collection display.',
    ownerId: user_WithArts.id,
    previewUrl: 'https://placehold.co/600x600/0F766E/FFFFFF?text=User+With+Arts+2',
    published: true,
    style: ['abstract'],
    tags: ['user-with-arts', 'published', 'abstract'],
    title: 'User With Arts Piece 2',
});

export const art_UserWithArts_3 = artsFactory.make({
    authorId: user_WithArts.id,
    description: 'Published art three created by the user with arts for public marketplace browsing.',
    ownerId: user_WithArts.id,
    previewUrl: 'https://placehold.co/600x600/7C3AED/FFFFFF?text=User+With+Arts+3',
    published: true,
    style: ['figurative'],
    tags: ['user-with-arts', 'published', 'figurative'],
    title: 'User With Arts Piece 3',
});

export const art_UserWithArts_4 = artsFactory.make({
    authorId: user_WithArts.id,
    description: 'Published art four created by the user with arts as part of a visible portfolio.',
    ownerId: user_WithArts.id,
    previewUrl: 'https://placehold.co/600x600/B45309/FFFFFF?text=User+With+Arts+4',
    published: true,
    style: ['surrealism'],
    tags: ['user-with-arts', 'published', 'portfolio'],
    title: 'User With Arts Piece 4',
});

export const art_UserBidsArts_1 = artsFactory.make({
    authorId: user_BidsArts.id,
    description: 'Bid-ready art one owned by the user who places bids with arts in negotiations.',
    ownerId: user_BidsArts.id,
    previewUrl: 'https://placehold.co/600x600/BE185D/FFFFFF?text=User+Bids+Arts+1',
    published: true,
    style: ['conceptual'],
    tags: ['user-bids-arts', 'published', 'bid-ready'],
    title: 'User Bids Arts Piece 1',
});

export const art_UserBidsArts_2 = artsFactory.make({
    authorId: user_BidsArts.id,
    description: 'Bid-ready art two owned by the user who uses arts while making propositions.',
    ownerId: user_BidsArts.id,
    previewUrl: 'https://placehold.co/600x600/4338CA/FFFFFF?text=User+Bids+Arts+2',
    published: true,
    style: ['contemporary'],
    tags: ['user-bids-arts', 'published', 'proposition'],
    title: 'User Bids Arts Piece 2',
});

export const art_UserNotPublishesArts_1 = artsFactory.make({
    authorId: user_NotPublishesArts.id,
    description: 'Unpublished art one created by the user who keeps artworks outside public listings.',
    ownerId: user_NotPublishesArts.id,
    previewUrl: 'https://placehold.co/600x600/334155/FFFFFF?text=User+Not+Publishes+1',
    published: false,
    style: ['minimalism'],
    tags: ['user-not-publishes-arts', 'unpublished', 'draft'],
    title: 'Hidden Studio Work 1',
});

export const art_UserNotPublishesArts_2 = artsFactory.make({
    authorId: user_NotPublishesArts.id,
    description: 'Unpublished art two created privately by the user who does not publish arts.',
    ownerId: user_NotPublishesArts.id,
    previewUrl: 'https://placehold.co/600x600/57534E/FFFFFF?text=User+Not+Publishes+2',
    published: false,
    style: ['abstract'],
    tags: ['user-not-publishes-arts', 'unpublished', 'private'],
    title: 'Hidden Studio Work 2',
});

export const art_UserNotPublishesArts_3 = artsFactory.make({
    authorId: user_NotPublishesArts.id,
    description: 'Unpublished art three stored in a private collection draft by the same user.',
    ownerId: user_NotPublishesArts.id,
    previewUrl: 'https://placehold.co/600x600/3F3F46/FFFFFF?text=User+Not+Publishes+3',
    published: false,
    style: ['expressionism'],
    tags: ['user-not-publishes-arts', 'unpublished', 'collection'],
    title: 'Hidden Studio Work 3',
});

export const art_WithProducts = artsFactory.make({
    createdById: user_NotPublishesArts.id,
    createdAt: new Date('2024-04-10T09:30:00Z'),
    authorId: user_NotPublishesArts.id,
    description:
        'Published art with connected merchandise prepared for storefront and public gallery testing scenarios.',
    modifiedById: user_NotPublishesArts.id,
    modifiedAt: new Date('2024-04-12T14:45:00Z'),
    ownerId: user_NotPublishesArts.id,
    previewUrl: 'https://placehold.co/600x600/1F2937/FFFFFF?text=Art+With+Products',
    published: true,
    style: ['realism', 'commercial illustration'],
    tags: ['art-with-products', 'published', 'merch-ready', 'storefront'],
    title: 'Published Art with Products',
});

export const art_UserOwns_Artist1_1 = artsFactory.make({
    authorId: user_Artist1.id,
    description: 'Art by artist one that is now owned by another user acting as the current art owner.',
    ownerId: user_Owns.id,
    previewUrl: 'https://placehold.co/600x600/15803D/FFFFFF?text=Owned+Artist1+Art',
    published: true,
    style: ['modern'],
    tags: ['foreign-owned', 'artist1', 'owner-user'],
    title: 'Transferred Artwork One',
});

export const art_UserOwns_Artist2_1 = artsFactory.make({
    authorId: user_Artist2.id,
    description: 'Art by artist two that is owned by a different user to cover owner-based scenarios.',
    ownerId: user_Owns.id,
    previewUrl: 'https://placehold.co/600x600/92400E/FFFFFF?text=Owned+Artist2+Art',
    published: true,
    style: ['conceptual', 'mixed media'],
    tags: ['foreign-owned', 'artist2', 'owner-user'],
    title: 'Transferred Artwork Two',
});

const makeSimpleArtCopies = (
    baseArt: typeof art_UserWithArts_1,
    count: number,
    copyLabel: string,
): Array<ReturnType<typeof artsFactory.make>> => {
    const { id: _ignoredId, ...baseArtFields } = baseArt;

    return Array.from({ length: count }, (_, index) => {
        const number = index + 1;
        const previewText = `${copyLabel} ${number}`.replace(/\s+/g, '+');

        return artsFactory.make({
            ...baseArtFields,
            description: `Simple copy ${number} of the base art for bulk seed coverage.`,
            previewUrl: `https://placehold.co/600x600/64748B/FFFFFF?text=${previewText}`,
            tags: [...baseArt.tags, 'copy', `copy-${number}`],
            title: `${copyLabel} ${number}`,
        });
    });
};

export const [
    art_UserWithArts_Copy_1,
    art_UserWithArts_Copy_2,
    art_UserWithArts_Copy_3,
    art_UserWithArts_Copy_4,
    art_UserWithArts_Copy_5,
    art_UserWithArts_Copy_6,
    art_UserWithArts_Copy_7,
    art_UserWithArts_Copy_8,
    art_UserWithArts_Copy_9,
    art_UserWithArts_Copy_10,
    art_UserWithArts_Copy_11,
    art_UserWithArts_Copy_12,
    art_UserWithArts_Copy_13,
    art_UserWithArts_Copy_14,
    art_UserWithArts_Copy_15,
    art_UserWithArts_Copy_16,
    art_UserWithArts_Copy_17,
    art_UserWithArts_Copy_18,
    art_UserWithArts_Copy_19,
    art_UserWithArts_Copy_20,
    art_UserWithArts_Copy_21,
    art_UserWithArts_Copy_22,
    art_UserWithArts_Copy_23,
    art_UserWithArts_Copy_24,
    art_UserWithArts_Copy_25,
    art_UserWithArts_Copy_26,
    art_UserWithArts_Copy_27,
    art_UserWithArts_Copy_28,
    art_UserWithArts_Copy_29,
    art_UserWithArts_Copy_30,
    art_UserWithArts_Copy_31,
    art_UserWithArts_Copy_32,
    art_UserWithArts_Copy_33,
    art_UserWithArts_Copy_34,
    art_UserWithArts_Copy_35,
    art_UserWithArts_Copy_36,
    art_UserWithArts_Copy_37,
    art_UserWithArts_Copy_38,
] = makeSimpleArtCopies(art_UserWithArts_1, 38, 'User With Arts Copy');
