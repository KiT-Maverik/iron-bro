'use client';

import { memo, type PropsWithChildren, useCallback, useMemo, useState } from 'react';

import { MasterModal } from './MasterModal/MasterModal.fe';
import { modalDefaults, modalStateDefaults } from './MasterModal/MasterModal.constants';
import type { ModalContextValue, ModalStateContextValue } from './MasterModal/MasterModal.types';
import { MasterToast } from './MasterToast/MasterToast.fe';
import { toastStateDefaults } from './MasterToast/MasterToast.constants';
import type { ToastContextValue, ToastStateContextValue } from './MasterToast/MasterToast.types';

import { ModalStateContext, ToastStateContext, UIOperationsContext } from './UIProvider.context';
import { useApiErrorNotifier } from './hooks/useApiErrorNotifier.hooks';
import { usePersistentData } from './hooks/usePersistentData.hooks';
import type { UIOperationsContextValue } from './UIProvider.types';

const MasterToastEntity = memo(MasterToast);
const MasterModalEntity = memo(MasterModal);

/**
 * Orchestrates global UI entities that rely on shared runtime context.
 *
 * The provider exposes a stable operations API through UIOperationsContext and keeps
 * each entity state in dedicated contexts to avoid unnecessary app-wide re-renders.
 *
 * Architectural note: this provider acts as a UI composition hub where global entities
 * can be coordinated via shared operations without direct cross-module coupling.
 */
export const UIProvider = ({ children }: PropsWithChildren) => {
    const [toastState, setToastState] = useState<ToastStateContextValue>(toastStateDefaults);
    const [modalState, setModalState] = useState<ModalStateContextValue>(modalStateDefaults);

    useApiErrorNotifier(setToastState);
    usePersistentData();

    const setToastAttributes = useCallback<ToastContextValue['setToastAttributes']>((payload) => {
        setToastState({
            alertProps: { ...payload.alertProps },
            alertTitleProps: { ...payload.alertTitleProps },
            content: payload.content,
            snackbarProps: {
                ...payload.snackbarProps,
                open: payload.snackbarProps?.open ?? true,
            },
            toastKey: Date.now(),
        });
    }, []);

    const setModalAttributes = useCallback<ModalContextValue['setModalAttributes']>((payload) => {
        setModalState({
            actionsProps: { ...payload.actionsProps },
            closeButtonProps: { ...payload.closeButtonProps },
            content: {
                ...modalDefaults.content,
                ...payload.content,
            },
            contentProps: { ...payload.contentProps },
            containerProps: { ...payload.containerProps },
            modalKey: Date.now(),
            modalProps: {
                ...payload.modalProps,
                open: payload.modalProps?.open ?? true,
            },
            titleProps: { ...payload.titleProps },
        });
    }, []);

    const operationsContextValue = useMemo(
        () =>
            ({
                setModalAttributes,
                setToastAttributes,
            }) as UIOperationsContextValue,
        [setModalAttributes, setToastAttributes],
    );

    return (
        <UIOperationsContext.Provider value={operationsContextValue}>
            {children}
            <ToastStateContext.Provider value={toastState}>
                <MasterToastEntity />
            </ToastStateContext.Provider>
            <ModalStateContext.Provider value={modalState}>
                <MasterModalEntity />
            </ModalStateContext.Provider>
        </UIOperationsContext.Provider>
    );
};
