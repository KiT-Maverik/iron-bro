import { usersFactory } from '@art/factories';

export const user_Bio_Long = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=3',
    bio: 'User with a long bio. Mariia Hnatiuk curates contemporary textile art, mentors young illustrators, documents every exhibition in detail, and keeps a rich public profile describing her practice, collaborations, and artistic interests.',
    coverImage: 'https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Mariia Hnatiuk',
});

export const user_Bio_Short = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=5',
    bio: 'User with short bio.',
    coverImage: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Ivan Melnyk',
});

export const user_Bio_Absent = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=7',
    coverImage: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Sofiia Bondar',
});

export const user_DisplayName_Long = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=9',
    bio: 'User with long display name.',
    coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Oleksandra Vynnychenko-Shevchenko',
});

export const user_DisplayName_Average = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=11',
    bio: 'User with average display name.',
    coverImage: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Taras Kovalenko',
});

export const user_DisplayName_Short = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=13',
    bio: 'User with short display name.',
    coverImage: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Lev',
});

export const user_NoAvatar = usersFactory.make({
    bio: 'User without avatar.',
    coverImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Nadiia Savchuk',
});

export const user_Modified = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=17',
    bio: 'User with modified metadata.',
    coverImage: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
    createdBy: 'seed script',
    createdAt: '2024-02-01T09:00:00Z',
    displayName: 'Maksym Polishchuk',
    modifiedBy: 'admin editor',
    modifiedAt: '2024-03-05T15:30:00Z',
});

export const user_NotModified = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=19',
    bio: 'User without modified metadata.',
    coverImage: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1600&q=80',
    createdBy: 'seed script',
    createdAt: '2024-02-01T09:00:00Z',
    displayName: 'Olena Tkachenko',
});

export const user_Artist1 = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=21',
    bio: 'User Artist 1. User with Artist Profile and avatar.',
    coverImage: 'https://images.unsplash.com/photo-1511300636408-a63a89df3482?auto=format&fit=crop&w=1600&q=80',
    displayName: 'User Artist 1',
});

export const user_Artist2 = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=23',
    bio: 'User Artist 2. User with Artist Profile and avatar.',
    coverImage: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1600&q=80',
    displayName: 'User Artist 2',
});

export const user_Publisher1 = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=25',
    bio: 'Publisher 1. User with Publisher Profile and avatar.',
    coverImage: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Publisher 1',
});

export const user_Publisher2 = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=27',
    bio: 'Publisher 2. User with Publisher Profile and avatar.',
    coverImage: 'https://images.unsplash.com/photo-1511884642898-4c92249e20b6?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Publisher 2',
});

export const user_Artist3_Publisher3 = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=29',
    bio: 'Artist 3 / Publisher 3. User with Artist & Publisher Profile and avatar.',
    coverImage: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Artist 3',
});

export const user_WithUnpublishedArts = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=31',
    bio: 'User with unpublished arts.',
    coverImage: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1600&q=80',
    displayName: 'Kateryna Dovzhenko',
});

export const user_WithArts = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=33',
    bio: 'User with arts.',
    coverImage: 'https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?auto=format&fit=crop&w=1600&q=80',
    displayName: 'User with Arts',
});

export const user_Owns = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=35',
    bio: 'Art owner. User owns another artist art.',
    coverImage: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1600&q=80',
    displayName: 'User owns',
});

export const user_BidsArts = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=37',
    bio: 'User bids with owned arts.',
    coverImage: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1600&q=80',
    displayName: 'User bids arts',
});

export const user_NotPublishesArts = usersFactory.make({
    avatar: 'https://i.pravatar.cc/150?img=39',
    bio: 'User does not publish arts.',
    coverImage: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1600&q=80',
    displayName: 'User not publishes arts',
});
