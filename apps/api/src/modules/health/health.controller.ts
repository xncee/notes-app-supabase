import type { Request, Response } from 'express';
import * as healthService from './health.service.js';

export async function getHealth(_req: Request, res: Response) {
    try {
        await healthService.checkDatabase();
        res.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
        res.status(503).json({ status: 'error', database: 'unreachable' });
    }
}
