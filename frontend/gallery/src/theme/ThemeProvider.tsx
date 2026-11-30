'use client';

import * as React from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme, CssBaseline } from '@mui/material';
import themeOptions from './theme';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = React.useMemo(() => createTheme(themeOptions), []);
    return (
        <MuiThemeProvider theme={theme}>
            <CssBaseline />
            {children}
        </MuiThemeProvider>
    );
}
