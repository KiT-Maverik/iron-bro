import { globalLocale } from '@constants';

import type { ToastEntities } from './MasterToast.types';

const label = {
    art: 'Art',
    offer: 'Offer',
    product: 'Product',
    proposition: 'Proposition',
    user: 'User',
} satisfies Record<ToastEntities, string>;

const locale = {
    entity: {
        label,
        created: (entity: ToastEntities) => globalLocale.status.created(label[entity]),
        deleted: (entity: ToastEntities) => globalLocale.status.deleted(label[entity]),
        modified: (entity: ToastEntities) => globalLocale.status.modified(label[entity]),
    },
} as const;

export default locale;
