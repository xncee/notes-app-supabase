import type { Request, Response } from 'express';
import * as usersService from './users.service.js';
import type { UpdateMeInput } from './users.validator.js';

export function getMe(req: Request, res: Response) {
    res.status(200).json({ user: req.user });
}

export async function updateMe(req: Request, res: Response) {
    const updated = await usersService.updateProfile(req.user.id, req.body as UpdateMeInput);
    res.status(200).json({ user: updated });
}
