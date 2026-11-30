import { page } from '@constants';

import type { ToastEntities_WithPage, ToastStateContextValue } from './MasterToast.types';

export const toastStateDefaults: ToastStateContextValue = {
    alertProps: {},
    alertTitleProps: {},
    content: {
        title: '',
    },
    snackbarProps: {
        open: false,
    },
    toastKey: 0,
};

export const entityLinks = {
    art: (id: string) => page.art.details(id),
    offer: (id: string) => `/offers/${id}`,
} satisfies Record<ToastEntities_WithPage, (id: string) => string>;

export const aria = {
    alert: 'Toast alert',
    closeButton: 'Toast close button',
    description: 'Toast description',
    snackbar: 'Toast snackbar',
    title: 'Toast title',
    customButton: {
        openEntityPage: (entity: ToastEntities_WithPage) => `Open ${entity} page toast button`,
    },
} as const;

export const testId = {
    countdownTrack: 'Toast countdown track',
} as const;
