'use client';
import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Divider, Stack, TextField, Typography } from '@mui/material';
import type { Login_RequestPayload } from '@iron-bro/contracts';
import { useLogin } from '@iron-bro/api-hooks';
import { useModal } from '../../contexts';
import { PasswordInput } from '../widgets';
import { SignupModal } from './SignupModal.fe';
import { RestorePasswordModal } from './RestorePasswordModal.fe';

export const SigninModal = (): JSX.Element => {
    const { closeModal, showModal } = useModal();
    const { login } = useLogin();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const isFormValid = email.trim().length > 0 && password.length > 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const request: Login_RequestPayload = {
            email,
            password,
        };
        login.mutate(request, {
            onSuccess: () => {
                closeModal();
            },
        });
    };

    return (
        <Box
            sx={{
                minWidth: { sm: 420, xs: '100%' },
                width: '100%',
            }}
        >
            <Stack component="form" onSubmit={handleSubmit} spacing={2.5} sx={{ pt: 1 }}>
                <Typography color="text.secondary" variant="body2">
                    Sign in with your email and password.
                </Typography>
                <Stack spacing={2}>
                    <TextField
                        autoComplete="email"
                        label="Email"
                        name="email"
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        value={email}
                        fullWidth
                    />
                    <PasswordInput
                        autoComplete="current-password"
                        label="Password"
                        name="password"
                        value={password}
                        onChange={setPassword}
                        required
                    />
                </Stack>
                {login.error ? <Alert severity="error">{login.error.code}</Alert> : null}
                <Button disabled={login.isPending || !isFormValid} fullWidth type="submit" variant="contained">
                    Sign In
                </Button>
                <Divider flexItem sx={{ py: 0.5, userSelect: 'none', cursor: 'default' }}>
                    or
                </Divider>
                <Button disabled fullWidth variant="outlined">
                    Sign In with Google
                </Button>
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
                    <Button
                        onClick={() => {
                            showModal.custom({
                                content: {
                                    content: <RestorePasswordModal />,
                                    title: 'Restore Password',
                                },
                            });
                        }}
                        variant="text"
                        size="small"
                    >
                        Restore Password
                    </Button>
                </Box>
            </Stack>
        </Box>
    );
};
