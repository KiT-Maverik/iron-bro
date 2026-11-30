import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import morgan from 'morgan';

import { masterRouter } from '@routes';
import { error } from '@services';

import { config } from './config.js';

export const createApp = () => {
    const app = express();

    app.use(
        cors({
            credentials: true,
            origin: config.corsOrigins && config.corsOrigins.length > 0 ? config.corsOrigins : true,
        }),
    );
    app.use(express.json());
    app.use(morgan('dev'));

    app.get('/health', (_req, res) => {
        res.json({ status: 'ok' });
    });

    app.use(masterRouter);

    app.use((caughtError: unknown, _req: Request, res: Response, _next: NextFunction) => {
        const normalized = error.normalization(caughtError, 'app').error;
        res.status(normalized.status).json({
            error: normalized.message,
            code: normalized.code,
            ...(normalized.details ?? {}),
        });
    });

    return app;
};
