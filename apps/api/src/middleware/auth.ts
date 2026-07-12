import { auth } from '@/lib/auth.js';
import type { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { HttpError } from './error.js';

export const requireAuth: RequestHandler = async (req, _res, next) => {
    const result = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
    });

    if (!result) {
        next(new HttpError(401, 'UNAUTHORIZED', 'Sign-in required'));
        return;
    }

    req.user = result.user;
    req.session = result.session;
    next();
};
