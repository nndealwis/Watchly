import { Router } from 'express';
import * as movieController from '../controllers/movieController.js';

const router = Router();

router.get('/', movieController.getFavorites);

export default router;
