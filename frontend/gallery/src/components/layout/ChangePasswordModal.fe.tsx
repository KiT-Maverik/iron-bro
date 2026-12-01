'use client';

import { useState, type FormEvent } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';

import { useChangePassword } from '@iron-bro/api-hooks';
import { password_Constraints } from '@iron-bro/contracts';

import { useModal } from '@contexts';
import { PasswordInput, PasswordValidator } from '@widgets';

export const ChangePasswordModal = (): JSX.Element => {
    const { closeModal } = useModal();
    const { changePassword } = useChangePassword();
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [localError, setLocalError] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const isPasswordValid = (password: string): boolean => {
        if (
            password.length < password_Constraints.minLength ||
            password.length > password_Constraints.maxLength
        ) {
            return false;
        }

        if (!password_Constraints.patterns.lowercase.test(password)) return false;
        if (!password_Constraints.patterns.uppercase.test(password)) return false;
        if (!password_Constraints.patterns.digit.test(password)) return false;
        if (!password_Constraints.patterns.specialCharacter.test(password)) return false;

        return true;
    };

    const isFormValid = oldPassword.length > 0 && isPasswordValid(newPassword) && oldPassword !== newPassword;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLocalError(null);

        if (!isFormValid) {
            setLocalError(
                oldPassword === newPassword
                    ? 'New password must be different from your current password.'
                    : 'Please fill out all fields correctly.',
            );
            return;
        }

        changePassword.mutate(
            {
                oldPassword,
                newPassword,
            },
            {
                onSuccess: () => {
                    setIsSubmitted(true);
                    setOldPassword('');
                    setNewPassword('');
                },
            },
        );
    };

    return (
        <Box sx={{ minWidth: { sm: 440, xs: '100%' }, width: '100%' }}>
            <Stack component="form" onSubmit={handleSubmit} spacing={2.5} sx={{ pt: 1 }}>
                <Typography color="text.secondary" variant="body2">
                    Update your current password. Enter the old password and choose a new secure one.
                </Typography>

                {!isSubmitted ? (
                    <>
                        <Stack spacing={2}>
                            <PasswordInput
                                autoComplete="current-password"
                                disabled={changePassword.isPending}
                                label="Old Password"
                                name="oldPassword"
                                onChange={(value) => {
                                    setOldPassword(value);
                                    setLocalError(null);
                                }}
                                required
                                value={oldPassword}
                            />
                            <Box>
                                <PasswordInput
                                    autoComplete="new-password"
                                    disabled={changePassword.isPending}
                                    label="New Password"
                                    name="newPassword"
                                    onChange={(value) => {
                                        setNewPassword(value);
                                        setLocalError(null);
                                    }}
                                    required
                                    value={newPassword}
                                />
                                <PasswordValidator password={newPassword} />
                            </Box>
                        </Stack>

                        {localError ? <Alert severity="error">{localError}</Alert> : null}
                        {changePassword.error ? <Alert severity="error">{changePassword.error.code}</Alert> : null}

                        <Button
                            disabled={changePassword.isPending || !isFormValid}
                            fullWidth
                            type="submit"
                            variant="contained"
                        >
                            {changePassword.isPending ? 'Changing...' : 'Change Password'}
                        </Button>
                    </>
                ) : (
                    <>
                        <Alert severity="success">Your password was changed successfully.</Alert>
                        <Button fullWidth onClick={closeModal} variant="contained">
                            Done
                        </Button>
                    </>
                )}
            </Stack>
        </Box>
    );
};
