import type { ModalStateContextValue } from './MasterModal.types';

export const modalDefaults = {
    content: {
        actions: undefined,
        content: undefined,
        showCloseButton: true,
        title: undefined,
    },
} as const;

export const modalStateDefaults: ModalStateContextValue = {
    actionsProps: {},
    closeButtonProps: {},
    content: modalDefaults.content,
    contentProps: {},
    containerProps: {},
    modalKey: 0,
    modalProps: {
        open: false,
    },
    titleProps: {},
};

export const aria = {
    closeButton: 'Close modal button',
} as const;

export const testId = {
    actions: 'master-modal-actions',
    container: 'master-modal-container',
    description: 'master-modal-description',
    root: 'master-modal-root',
    title: 'master-modal-title',
} as const;
