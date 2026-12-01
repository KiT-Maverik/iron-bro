'use client';

import { Box, Typography, Grid, useTheme } from '@mui/material';

import { password_Constraints } from '@iron-bro/contracts';

interface PasswordValidatorProps {
    password: string;
}

interface ConstraintStatus {
    label: string;
    isValid: boolean;
    emoji: string;
}

export const PasswordValidator = ({ password }: PasswordValidatorProps): JSX.Element => {
    const theme = useTheme();
    const constraints = password_Constraints;
    const inactiveEmoji = theme.palette.mode === 'dark' ? '⚫️' : '⚪️';

    const getConstraintStatus = (): ConstraintStatus[] => {
        const validations: ConstraintStatus[] = [];

        validations.push({
            label: `Min ${constraints.minLength} characters`,
            isValid: password.length >= constraints.minLength,
            emoji: password.length >= constraints.minLength ? '😎' : inactiveEmoji,
        });

        validations.push({
            label: `Max ${constraints.maxLength} characters`,
            isValid: password.length <= constraints.maxLength,
            emoji: password.length <= constraints.maxLength ? '😉' : inactiveEmoji,
        });

        validations.push({
            label: 'Uppercase letter',
            isValid: constraints.patterns.uppercase.test(password),
            emoji: constraints.patterns.uppercase.test(password) ? '🫡' : inactiveEmoji,
        });

        validations.push({
            label: 'Lowercase letter',
            isValid: constraints.patterns.lowercase.test(password),
            emoji: constraints.patterns.lowercase.test(password) ? '😘' : inactiveEmoji,
        });

        validations.push({
            label: 'Digit',
            isValid: constraints.patterns.digit.test(password),
            emoji: constraints.patterns.digit.test(password) ? '🤟' : inactiveEmoji,
        });

        validations.push({
            label: 'Special symbol',
            isValid: constraints.patterns.specialCharacter.test(password),
            emoji: constraints.patterns.specialCharacter.test(password) ? '🙀' : inactiveEmoji,
        });

        return validations;
    };

    const statuses = getConstraintStatus();

    return (
        <Box sx={{ mt: 1 }}>
            <Grid
                container
                columnSpacing={1}
                rowSpacing={0}
                sx={{
                    '& > div:nth-child(odd)': {
                        justifyContent: 'flex-end',
                    },
                    '& > div:nth-child(even)': {
                        justifyContent: 'flex-end',
                        flexDirection: 'row-reverse',
                    },
                }}
            >
                {statuses.map((status) => (
                    <Grid
                        size={{ xs: 12, sm: 6 }}
                        key={status.label}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                        }}
                    >
                        <Typography
                            variant="body2"
                            sx={{
                                color: status.isValid ? '#4CAF50' : '#666666',
                                fontSize: '13px',
                            }}
                        >
                            {status.label}
                        </Typography>
                        <Box sx={{ fontSize: '20px', flexShrink: 0 }}>{status.emoji}</Box>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};
