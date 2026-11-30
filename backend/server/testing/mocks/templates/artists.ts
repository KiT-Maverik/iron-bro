import { artistsFactory } from '@art/factories';

import { user_Artist1, user_Artist2, user_Artist3_Publisher3 } from './users.js';

export const artist_Artist1 = artistsFactory.make({ userId: user_Artist1.id });

export const artist_Artist2 = artistsFactory.make({ userId: user_Artist2.id });

export const artist_Artist3 = artistsFactory.make({ userId: user_Artist3_Publisher3.id });
