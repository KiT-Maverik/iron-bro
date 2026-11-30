'use client';

import { useContext, type SyntheticEvent } from 'react';
import { Close as CloseIcon } from '@mui/icons-material';
import { Alert, AlertTitle, Box, IconButton, Snackbar, type SnackbarProps, Typography } from '@mui/material';

import { ToastStateContext } from '../UIProvider.context';
import { aria, testId } from './MasterToast.constants';
import { useToast } from './MasterToast.hooks';
import styles from './MasterToast.styles';

const autohideDefaultDuration = 4000;

/**
 * Centralized global toast renderer/controller.
 *
 * Consumes toast state from ToastStateContext and applies unified rendering,
 * behavior, and visuals for all system toast notifications.
 */
export const MasterToast = () => {
    const toastStateContext = useContext(ToastStateContext);
    const { closeToast } = useToast();

    if (!toastStateContext) {
        throw new Error('MasterToast must be used inside ToastStateContext');
    }

    const { alertProps, alertTitleProps, content, snackbarProps, toastKey } = toastStateContext;

    if (!snackbarProps.open) {
        return null;
    }

    const { actions, description, showCloseButton = true, title } = content;

    const handleClose: NonNullable<SnackbarProps['onClose']> = (event, reason) => {
        snackbarProps.onClose?.(event, reason);
        closeToast(event, reason);
    };

    const handleAlertClose = (event: SyntheticEvent) => {
        alertProps.onClose?.(event);
        closeToast(event, 'escapeKeyDown');
    };

    const alertActions = [
        ...(actions ?? []),
        ...(showCloseButton
            ? [
                  <IconButton
                      aria-label={aria.closeButton}
                      key="close-toast"
                      onClick={handleAlertClose}
                      size="medium"
                      sx={{
                          color: 'common.white',
                      }}
                  >
                      <CloseIcon fontSize="medium" />
                  </IconButton>,
              ]
            : []),
    ];

    return (
        <Snackbar
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            aria-label={aria.snackbar}
            autoHideDuration={autohideDefaultDuration}
            {...snackbarProps}
            key={toastKey}
            onClose={handleClose}
        >
            <Alert
                aria-label={aria.alert}
                severity="info"
                sx={{ width: '100%' }}
                variant="filled"
                {...alertProps}
                action={
                    alertActions.length > 0 ? (
                        <Box sx={{ alignItems: 'center', display: 'flex', gap: 2 }}>{alertActions}</Box>
                    ) : undefined
                }
            >
                <AlertTitle aria-label={aria.title} {...alertTitleProps}>
                    {title}
                </AlertTitle>
                {description ? (
                    <Typography aria-label={aria.description} component="div" variant="body2">
                        {description}
                    </Typography>
                ) : null}
                {snackbarProps.autoHideDuration !== null ? (
                    <Box sx={styles.countdownTrack} aria-label={testId.countdownTrack}>
                        <Box
                            sx={{
                                ...styles.countdownFill,
                                animation: `toastCountdownShrink ${snackbarProps.autoHideDuration ?? autohideDefaultDuration}ms linear forwards`,
                            }}
                        />
                    </Box>
                ) : null}
            </Alert>
        </Snackbar>
    );
};
