import * as movieService from '../services/movieService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const getMovies = asyncHandler(async (req, res) => {
  const movies = await movieService.getAllMovies(req.query);
  return sendSuccess(res, 200, 'Movies retrieved successfully', movies);
});

export const getMovieById = asyncHandler(async (req, res) => {
  const movie = await movieService.getMovieById(req.params.id);
  return sendSuccess(res, 200, 'Movie retrieved successfully', movie);
});

export const createMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.createMovie(req.body);
  return sendSuccess(res, 201, 'Movie created successfully', movie);
});

export const updateMovie = asyncHandler(async (req, res) => {
  const movie = await movieService.updateMovie(req.params.id, req.body);
  return sendSuccess(res, 200, 'Movie updated successfully', movie);
});

export const deleteMovie = asyncHandler(async (req, res) => {
  const deleted = await movieService.deleteMovie(req.params.id);
  return sendSuccess(res, 200, 'Movie deleted successfully', deleted);
});

export const getWatchlist = asyncHandler(async (req, res) => {
  const watchlist = await movieService.getWatchlist(req.query);
  return sendSuccess(res, 200, 'Watchlist retrieved successfully', watchlist);
});

export const addToWatchlist = asyncHandler(async (req, res) => {
  const movie = await movieService.addToWatchlist(req.body);
  return sendSuccess(res, 201, 'Movie added to watchlist successfully', movie);
});

export const removeFromWatchlist = asyncHandler(async (req, res) => {
  const removed = await movieService.removeFromWatchlist(req.params.id);
  return sendSuccess(res, 200, 'Movie removed from watchlist successfully', removed);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { status, watchedDate } = req.body;
  const movie = await movieService.updateMovieStatus(req.params.id, status, watchedDate);
  return sendSuccess(res, 200, 'Movie status updated successfully', movie);
});

export const updateReview = asyncHandler(async (req, res) => {
  const { rating, review } = req.body;
  const movie = await movieService.updateMovieReview(req.params.id, { rating, review });
  return sendSuccess(res, 200, 'Movie rating and review updated successfully', movie);
});

export const deleteReview = asyncHandler(async (req, res) => {
  const movie = await movieService.deleteMovieReview(req.params.id);
  return sendSuccess(res, 200, 'Movie rating and review removed successfully', movie);
});

export const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await movieService.getFavoriteMovies(req.query);
  return sendSuccess(res, 200, 'Favorite movies retrieved successfully', favorites);
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const explicit = req.body?.isFavorite;
  const movie = await movieService.updateFavoriteStatus(req.params.id, explicit);
  return sendSuccess(res, 200, 'Movie favorite status updated successfully', movie);
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await movieService.getWatchHistory(req.query);
  return sendSuccess(res, 200, 'Watch history retrieved successfully', history);
});
