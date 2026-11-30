'use client';

import { useState } from 'react';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

interface PasswordInputSlots {
    textField?: Partial<TextFieldProps>;
    label?: string;
    ariaLabel?: string;
}

interface PasswordInputProps {
    value: string;
    onChange: (value: string) => void;
    slots?: PasswordInputSlots;
    label?: string;
    autoComplete?: string;
    required?: boolean;
    fullWidth?: boolean;
    name?: string;
    disabled?: boolean;
    error?: boolean;
    helperText?: string;
}

export const PasswordInput = ({
    value,
    onChange,
    slots,
    label,
    autoComplete = 'off',
    required = false,
    fullWidth = true,
    name,
    disabled = false,
    error = false,
    helperText,
}: PasswordInputProps): JSX.Element => {
    const [showPassword, setShowPassword] = useState(false);

    const handleTogglePassword = () => {
        setShowPassword(!showPassword);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
    };

    return (
        <TextField
            label={slots?.label || label}
            aria-label={slots?.ariaLabel}
            name={name}
            autoComplete={autoComplete}
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
            fullWidth={fullWidth}
            disabled={disabled}
            error={error}
            helperText={helperText}
            slotProps={{
                input: {
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                edge="end"
                                onClick={handleTogglePassword}
                                onMouseDown={handleMouseDown}
                                tabIndex={-1}
                                disabled={disabled}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                        </InputAdornment>
                    ),
                },
            }}
            {...slots?.textField}
        />
    );
};
