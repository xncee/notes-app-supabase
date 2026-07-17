import { Router } from 'express';
import { requireAuth } from '@/middleware/auth.js';
import { validate } from '@/middleware/validate.js';
import { updateMeSchema } from './users.validator.js';
import * as ctrl from './users.controller.js';

const router: Router = Router();

router.get('/', requireAuth, ctrl.getMe);
router.patch(
    '/',
    requireAuth,
    validate({ body: updateMeSchema }),
    ctrl.updateMe,
);

export default router;
