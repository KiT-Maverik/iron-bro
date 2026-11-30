import type { BoxProps, IconButtonProps, ModalProps, TypographyProps } from '@mui/material';
import type { ReactNode } from 'react';

export type ModalRootProps = Omit<ModalProps, 'children' | 'open'>;
export type ModalStateProps = Partial<ModalRootProps> & {
    open: boolean;
};
export type ModalContainerProps = Omit<BoxProps, 'children'>;
export type ModalActionsProps = Omit<BoxProps, 'children'>;
export type ModalCloseButtonProps = Omit<IconButtonProps, 'children' | 'onClick'>;
export type ModalContentProps = Omit<TypographyProps, 'children'>;
export type ModalTitleProps = Omit<TypographyProps, 'children'>;

export interface ModalContent {
    actions?: ReactNode;
    content?: ReactNode;
    showCloseButton?: boolean;
    title?: ReactNode;
}

export interface ModalCreatePayload {
    actionsProps?: Partial<ModalActionsProps>;
    closeButtonProps?: Partial<ModalCloseButtonProps>;
    contentProps?: Partial<ModalContentProps>;
    containerProps?: Partial<ModalContainerProps>;
    content: ModalContent;
    modalProps?: Partial<ModalStateProps>;
    titleProps?: Partial<ModalTitleProps>;
}

export interface ModalApi {
    continueDraft: (options: Required<Pick<ModalContent, 'actions'>> & Pick<ModalContent, 'showCloseButton'>) => void;
    confirmation: (
        options: Required<Pick<ModalContent, 'actions' | 'content' | 'title'>> & Pick<ModalContent, 'showCloseButton'>,
    ) => void;
    custom: (payload: ModalCreatePayload) => void;
}

export interface ModalContextValue {
    setModalAttributes: (payload: ModalCreatePayload) => void;
}

export interface ModalStateContextValue {
    actionsProps: ModalActionsProps;
    closeButtonProps: ModalCloseButtonProps;
    contentProps: ModalContentProps;
    content: ModalContent;
    containerProps: ModalContainerProps;
    modalKey: number;
    modalProps: ModalStateProps;
    titleProps: ModalTitleProps;
}
