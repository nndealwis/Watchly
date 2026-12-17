import { Router } from 'express';
import * as movieController from '../controllers/movieController.js';
import { validateCreateMovie } from '../middleware/validateMovie.js';

const router = Router();

router.get('/', movieController.getWatchlist);
router.post('/', validateCreateMovie, movieController.addToWatchlist);
router.delete('/:id', movieController.removeFromWatchlist);

export default router;
