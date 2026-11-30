import { publishersFactory } from '@art/factories';

import { user_Artist3_Publisher3, user_Publisher1, user_Publisher2 } from './users.js';

export const publisher_Publisher1 = publishersFactory.make({ userId: user_Publisher1.id });

export const publisher_Publisher2 = publishersFactory.make({ userId: user_Publisher2.id });

export const publisher_Publisher3 = publishersFactory.make({ userId: user_Artist3_Publisher3.id });
