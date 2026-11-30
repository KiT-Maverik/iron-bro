import type { AlertProps, AlertTitleProps, SnackbarProps } from '@mui/material';
import type { ReactNode } from 'react';

export type ToastEntities_WithPage = 'art' | 'offer';
export type ToastEntities_NoPage = 'proposition' | 'product' | 'user';
export type ToastEntities = ToastEntities_WithPage | ToastEntities_NoPage;

export type ToastAlertProps = Omit<AlertProps, 'action' | 'children'>;
export type ToastAlertTitleProps = AlertTitleProps;
export type ToastSnackbarProps = SnackbarProps;
type ToastSnackbarInputProps = ToastSnackbarProps;

export interface ToastContent {
    actions?: ReactNode[];
    description?: ReactNode;
    showCloseButton?: boolean;
    title: ReactNode;
}

export interface ToastCreatePayload {
    alertProps?: Partial<ToastAlertProps>;
    alertTitleProps?: Partial<ToastAlertTitleProps>;
    content: ToastContent;
    snackbarProps?: Partial<ToastSnackbarInputProps>;
}

export interface ToastApi {
    custom: (payload: ToastCreatePayload) => void;
    error: (payload: Pick<ToastContent, 'description' | 'title'>) => void;
    entity: {
        created: {
            (entity: ToastEntities_NoPage): void;
            (entity: ToastEntities_WithPage, id: string): void;
        };
        deleted: (entity: ToastEntities) => void;
        edited: (entity: ToastEntities) => void;
    };
}

export interface ToastContextValue {
    setToastAttributes: (payload: ToastCreatePayload) => void;
}

export interface ToastStateContextValue {
    alertProps: ToastAlertProps;
    alertTitleProps: ToastAlertTitleProps;
    content: ToastContent;
    snackbarProps: ToastSnackbarProps;
    toastKey: number;
}
