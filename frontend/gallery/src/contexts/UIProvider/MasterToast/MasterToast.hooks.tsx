import { useCallback, useContext, useMemo, type ElementType } from 'react';
import { Button, type SnackbarProps } from '@mui/material';
import NextLink from 'next/link';

import { UIOperationsContext } from '../UIProvider.context';
import { aria, entityLinks, toastStateDefaults } from './MasterToast.constants';
import locale from './MasterToast.locale';
import styles from './MasterToast.styles';
import type {
    ToastApi,
    ToastContent,
    ToastEntities,
    ToastEntities_NoPage,
    ToastEntities_WithPage,
} from './MasterToast.types';

export const useToast = () => {
    const context = useContext(UIOperationsContext);

    if (!context) {
        throw new Error('useToast must be used inside UIProvider');
    }

    const { setToastAttributes } = context;

    const closeToastState = useCallback(() => {
        setToastAttributes({
            alertProps: toastStateDefaults.alertProps,
            alertTitleProps: toastStateDefaults.alertTitleProps,
            content: toastStateDefaults.content,
            snackbarProps: {
                ...toastStateDefaults.snackbarProps,
                open: false,
            } satisfies Partial<SnackbarProps>,
        });
    }, [setToastAttributes]);

    const closeToast = useCallback<NonNullable<SnackbarProps['onClose']>>(
        (_event, reason) => {
            if (reason === 'clickaway') {
                return;
            }

            closeToastState();
        },
        [closeToastState],
    );

    const closeToastAfterNavigation = useCallback(() => {
        window.setTimeout(() => {
            closeToastState();
        }, 0);
    }, [closeToastState]);

    type CreatedNoPage = (entity: ToastEntities_NoPage) => void;
    type CreatedWithPage = (entity: ToastEntities_WithPage, id: string) => void;

    const created = useCallback<CreatedNoPage & CreatedWithPage>(
        (entity: ToastEntities, id?: string) => {
            const label = 'Open';
            let actions: ToastContent['actions'];
            let message;

            if (id !== undefined) {
                actions = [
                    <Button
                        aria-label={aria.customButton.openEntityPage(entity as ToastEntities_WithPage)}
                        component={NextLink as ElementType}
                        key="open"
                        onClick={closeToastAfterNavigation}
                        sx={styles.button}
                        href={entityLinks[entity as ToastEntities_WithPage](String(id))}
                    >
                        {label}
                    </Button>,
                ];
                message = `Click "${label}" to see the details`;
            } else {
                message = 'Changes saved successfully';
            }

            setToastAttributes({
                alertProps: {
                    severity: 'success',
                },
                content: {
                    actions,
                    description: message,
                    title: locale.entity.created(entity),
                },
            });
        },
        [closeToastAfterNavigation, setToastAttributes],
    );

    const edited = useCallback<ToastApi['entity']['edited']>(
        (entity) => {
            setToastAttributes({
                alertProps: {
                    severity: 'info',
                },
                content: {
                    description: 'Changes saved successfully',
                    title: locale.entity.modified(entity),
                },
            });
        },
        [setToastAttributes],
    );

    const deleted = useCallback<ToastApi['entity']['deleted']>(
        (entity) => {
            setToastAttributes({
                alertProps: {
                    severity: 'info',
                },
                content: {
                    title: locale.entity.deleted(entity),
                },
            });
        },
        [setToastAttributes],
    );

    const error = useCallback<ToastApi['error']>(
        ({ description, title }) => {
            setToastAttributes({
                alertProps: {
                    severity: 'error',
                },
                content: {
                    description,
                    title,
                },
            });
        },
        [setToastAttributes],
    );

    const showToast = useMemo<ToastApi>(
        () => ({
            custom: setToastAttributes,
            error,
            entity: {
                created,
                deleted,
                edited,
            },
        }),
        [created, deleted, edited, error, setToastAttributes],
    );

    return {
        closeToast,
        showToast,
    };
};
