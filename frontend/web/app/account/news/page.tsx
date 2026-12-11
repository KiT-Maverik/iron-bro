import type { Metadata } from 'next';
import { NewsList_Schema } from '@iron-bro/contracts/api';
import { ownerData } from '../_lib/server';
import { NewsFeed } from './NewsFeed';

export const metadata: Metadata = { title: 'News — Iron Bro' };

export default async function AccountNewsPage() {
    // Initial unread batch is server-rendered for a fast first paint and authenticated by the owner session.
    // Subsequent batches and the Archive tab load on demand; never fetch the entire news history.
    const initial = await ownerData('news?view=new', NewsList_Schema);
    return <NewsFeed initial={initial} />;
}
