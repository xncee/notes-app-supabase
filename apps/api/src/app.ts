import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { loggerMiddleware } from './middleware/logger.js';
import { errorMiddleware } from './middleware/error.js';
import { router } from './router.js';

export const app: express.Application = express();

app.use(helmet());
app.use(
    cors({
        origin: process.env.WEB_URL ?? 'http://localhost:5173',
        credentials: true,
    }),
);
app.use(loggerMiddleware);

app.use(express.json());
app.use('/api/v1', router);

// Error Boundary
app.use(errorMiddleware);
