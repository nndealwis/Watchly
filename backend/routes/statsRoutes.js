import { Router } from 'express';
import * as statsController from '../controllers/statsController.js';

const router = Router();

router.get('/dashboard', statsController.getDashboardStats);
router.get('/viewing', statsController.getViewingStats);

export default router;
