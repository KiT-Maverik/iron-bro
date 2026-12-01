'use client';

import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Divider, Stack, TextField, Typography } from '@mui/material';

import type { Register_RequestPayload } from '@iron-bro/contracts';
import { useRegister } from '@iron-bro/api-hooks';
import { password_Constraints } from '@iron-bro/contracts';

import { useModal } from '@contexts';
import { PasswordInput, PasswordValidator } from '@widgets';

import { SigninModal } from './SigninModal.fe';
import { RestorePasswordModal } from './RestorePasswordModal.fe';

export const SignupModal = (): JSX.Element => {
    const { closeModal, showModal } = useModal();
    const { register } = useRegister();
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [localError, setLocalError] = useState<string | null>(null);

    const isPasswordValid = (pwd: string): boolean => {
        if (pwd.length < password_Constraints.minLength || pwd.length > password_Constraints.maxLength) {
            return false;
        }
        if (!password_Constraints.patterns.lowercase.test(pwd)) return false;
        if (!password_Constraints.patterns.uppercase.test(pwd)) return false;
        if (!password_Constraints.patterns.digit.test(pwd)) return false;
        if (!password_Constraints.patterns.specialCharacter.test(pwd)) return false;
        return true;
    };

    const isFormValid = displayName.trim().length > 0 && email.trim().length > 0 && isPasswordValid(password);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLocalError(null);

        if (!isFormValid) {
            setLocalError('Please fill out all fields correctly.');
            return;
        }

        const request: Register_RequestPayload = {
            displayName,
            email,
            password,
        };

        register.mutate(request, {
            onSuccess: () => {
                closeModal();
            },
        });
    };

    return (
        <Box
            sx={{
                minWidth: { sm: 440, xs: '100%' },
                width: '100%',
            }}
        >
            <Stack component="form" onSubmit={handleSubmit} spacing={2.5} sx={{ pt: 1 }}>
                <Typography color="text.secondary" variant="body2">
                    Create an account with your email and a password.
                </Typography>

                <Stack spacing={2}>
                    <TextField
                        autoComplete="name"
                        label="Display Name"
                        name="displayName"
                        onChange={(event) => setDisplayName(event.target.value)}
                        required
                        value={displayName}
                        fullWidth
                    />
                    <TextField
                        autoComplete="email"
                        label="Email"
                        name="email"
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        value={email}
                        fullWidth
                    />
                    <Box>
                        <PasswordInput
                            autoComplete="new-password"
                            label="Password"
                            name="password"
                            value={password}
                            onChange={setPassword}
                            required
                        />
                        <PasswordValidator password={password} />
                    </Box>
                </Stack>

                {localError ? <Alert severity="error">{localError}</Alert> : null}
                {register.error ? <Alert severity="error">{register.error.code}</Alert> : null}

                <Button disabled={register.isPending || !isFormValid} fullWidth type="submit" variant="contained">
                    Sign Up
                </Button>

                <Divider flexItem sx={{ py: 0.5, userSelect: 'none', cursor: 'default' }}>
                    or
                </Divider>

                <Button disabled fullWidth variant="outlined">
                    Sign Up with Google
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
