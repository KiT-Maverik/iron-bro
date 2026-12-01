'use client';
import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useModal } from '../../contexts';
import { useRestorePassword } from '@iron-bro/api-hooks';
import { SigninModal } from './SigninModal.fe';
import { SignupModal } from './SignupModal.fe';
export const RestorePasswordModal = (): JSX.Element => {
    const { showModal } = useModal();
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const { restorePassword } = useRestorePassword();

    const isFormValid = email.trim().length > 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        restorePassword.mutate(
            { email },
            {
                onSuccess: () => {
                    setIsSubmitted(true);
                },
            },
        );
    };
    return (
        <Box sx={{ minWidth: { sm: 420, xs: '100%' }, width: '100%' }}>
            <Stack component="form" onSubmit={handleSubmit} spacing={2.5} sx={{ pt: 1 }}>
                <Typography color="text.secondary" variant="body2">
                    Enter your email to receive a password reset link.
                </Typography>
                {!isSubmitted ? (
                    <>
                        <TextField
                            autoComplete="email"
                            label="Email"
                            name="email"
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            type="email"
                            value={email}
                            fullWidth
                            disabled={restorePassword.isPending}
                        />
                        {restorePassword.error ? (
                            <Alert severity="error">
                                {restorePassword.error.code || 'Failed to send reset link. Please try again.'}
                            </Alert>
                        ) : null}
                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            disabled={restorePassword.isPending || !isFormValid}
                        >
                            {restorePassword.isPending ? 'Sending...' : 'Send Reset Link'}
                        </Button>
                    </>
                ) : (
                    <Alert severity="success">Check your email for password reset instructions.</Alert>
                )}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 1,
                        pt: 1,
                    }}
                >
                    <Button
                        onClick={() => {
                            showModal.custom({
                                content: {
                                    content: <SigninModal />,
                                    title: 'Sign in',
                                },
                            });
                        }}
                        variant="text"
                        size="small"
                    >
                        Sign in
                    </Button>
                    <Button
                        onClick={() => {
                            showModal.custom({
                                content: {
                                    content: <SignupModal />,
                                    title: 'Sign up',
                                },
                            });
                        }}
                        variant="text"
                        size="small"
                    >
                        Sign up
                    </Button>
                </Box>
            </Stack>
        </Box>
    );
};
