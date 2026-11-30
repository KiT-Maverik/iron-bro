'use client';

import { useContext } from 'react';
import { Close as CloseIcon } from '@mui/icons-material';
import { Box, IconButton, Modal, type IconButtonProps, type ModalProps, Typography } from '@mui/material';

import { ModalStateContext } from '../UIProvider.context';
import { aria, testId } from './MasterModal.constants';
import { useModal } from './MasterModal.hooks';
import styles from './MasterModal.styles';

/**
 * Centralized global modal renderer/controller.
 *
 * Consumes modal state from ModalStateContext and applies unified rendering,
 * behavior, and composition for shared modal flows across the application.
 */
export const MasterModal = () => {
    const modalStateContext = useContext(ModalStateContext);
    const { closeModal } = useModal();

    if (!modalStateContext) {
        throw new Error('MasterModal must be used inside ModalStateContext');
    }

    const { actionsProps, closeButtonProps, content, contentProps, containerProps, modalKey, modalProps, titleProps } =
        modalStateContext;

    if (!modalProps.open) {
        return null;
    }

    const { actions, content: modalContent, showCloseButton = true, title } = content;
    const modalOnClose = modalProps.onClose;

    const handleClose: NonNullable<ModalProps['onClose']> = (event, reason) => {
        modalOnClose?.(event, reason);
        closeModal();
    };

    const handleCloseClick: NonNullable<IconButtonProps['onClick']> = (event) => {
        modalOnClose?.(event, 'escapeKeyDown');
        closeModal();
    };

    return (
        <Modal
            aria-describedby={modalContent ? testId.description : undefined}
            aria-labelledby={title ? testId.title : undefined}
            data-testid={testId.root}
            {...modalProps}
            key={modalKey}
            onClose={handleClose}
        >
            <Box data-testid={testId.container} sx={styles.container} {...containerProps}>
                {title || showCloseButton ? (
                    <Box sx={styles.header}>
                        {title ? (
                            <Typography id={testId.title} variant="h4" {...titleProps}>
                                {title}
                            </Typography>
                        ) : (
                            <Box />
                        )}
                        {showCloseButton ? (
                            <IconButton
                                aria-label={aria.closeButton}
                                onClick={handleCloseClick}
                                size="small"
                                {...closeButtonProps}
                            >
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        ) : null}
                    </Box>
                ) : null}
                {typeof modalContent === 'string' ? (
                    <Typography id={testId.description} variant="body2" sx={{ mt: 1 }} {...contentProps}>
                        {modalContent}
                    </Typography>
                ) : modalContent ? (
                    <Box id={testId.description}>{modalContent}</Box>
                ) : null}
                {actions ? (
                    <Box data-testid={testId.actions} sx={styles.actions} {...actionsProps}>
                        {actions}
                    </Box>
                ) : null}
            </Box>
        </Modal>
    );
};
