import { Router } from 'express';
import * as movieController from '../controllers/movieController.js';
import {
  validateCreateMovie,
  validateUpdateMovie,
  validateStatusUpdate,
  validateReviewUpdate,
  validateFavoriteUpdate,
} from '../middleware/validateMovie.js';

const router = Router();

// Movie CRUD & Search/Filtering
router.get('/', movieController.getMovies);
router.get('/:id', movieController.getMovieById);
router.post('/', validateCreateMovie, movieController.createMovie);
router.put('/:id', validateUpdateMovie, movieController.updateMovie);
router.delete('/:id', movieController.deleteMovie);

// Movie Status Management
router.patch('/:id/status', validateStatusUpdate, movieController.updateStatus);

// Ratings & Reviews
router.patch('/:id/review', validateReviewUpdate, movieController.updateReview);
router.put('/:id/review', validateReviewUpdate, movieController.updateReview);
router.delete('/:id/review', movieController.deleteReview);

// Favorites toggle
router.patch('/:id/favorite', validateFavoriteUpdate, movieController.toggleFavorite);

export default router;
