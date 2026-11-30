import { useCallback, useContext, useMemo } from 'react';
import type { ModalProps } from '@mui/material';

import { UIOperationsContext } from '../UIProvider.context';
import { modalStateDefaults } from './MasterModal.constants';
import locale from './MasterModal.locale';
import type { ModalApi, ModalContent } from './MasterModal.types';

export const useModal = () => {
    const context = useContext(UIOperationsContext);

    if (!context) {
        throw new Error('useModal must be used inside UIProvider');
    }

    const { setModalAttributes } = context;

    const closeModal = useCallback(() => {
        setModalAttributes({
            actionsProps: modalStateDefaults.actionsProps,
            closeButtonProps: modalStateDefaults.closeButtonProps,
            content: modalStateDefaults.content,
            contentProps: modalStateDefaults.contentProps,
            containerProps: modalStateDefaults.containerProps,
            modalProps: {
                ...modalStateDefaults.modalProps,
                open: false,
            } satisfies Partial<ModalProps>,
            titleProps: modalStateDefaults.titleProps,
        });
    }, [setModalAttributes]);

    type ConfirmationPresetOptions = Required<Pick<ModalContent, 'actions' | 'content' | 'title'>> &
        Pick<ModalContent, 'showCloseButton'>;
    type ContinueDraftPresetOptions = Required<Pick<ModalContent, 'actions'>> & Pick<ModalContent, 'showCloseButton'>;

    const continueDraft = useCallback<ModalApi['continueDraft']>(
        (options: ContinueDraftPresetOptions) => {
            setModalAttributes({
                content: {
                    actions: options.actions,
                    content: locale.presets.continueDraft.content,
                    showCloseButton: options.showCloseButton ?? true,
                    title: locale.presets.continueDraft.title,
                },
            });
        },
        [setModalAttributes],
    );

    const confirmation = useCallback<ModalApi['confirmation']>(
        (options?: ConfirmationPresetOptions) => {
            setModalAttributes({
                content: {
                    actions: options?.actions,
                    content: options?.content ?? locale.presets.confirmation.content,
                    showCloseButton: options?.showCloseButton ?? true,
                    title: options?.title ?? locale.presets.confirmation.title,
                },
            });
        },
        [setModalAttributes],
    );

    const showModal = useMemo<ModalApi>(
        () => ({
            continueDraft,
            confirmation,
            custom: setModalAttributes,
        }),
        [confirmation, continueDraft, setModalAttributes],
    );

    return {
        closeModal,
        showModal,
    };
};
