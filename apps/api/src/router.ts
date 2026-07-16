import { Router } from 'express';
import healthRouter from './modules/health/health.routes.js';

export const router: Router = Router();

router.use('/health', healthRouter);
