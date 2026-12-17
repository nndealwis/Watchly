import { AppError } from '../utils/AppError.js';

export const MOVIE_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

const MAX_RELEASE_YEAR = new Date().getFullYear() + 5;
const MIN_RELEASE_YEAR = 1888;

const isNonEmptyString = (val) => typeof val === 'string' && val.trim().length > 0;

const isValidHttpUrl = (val) => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidIsoDate = (val) => {
  if (typeof val !== 'string' || !val.trim()) return false;
  const timestamp = Date.parse(val);
  return !Number.isNaN(timestamp);
};

const validateCommonFields = (body, { isCreate }) => {
  const errors = [];

  if (isCreate || body.title !== undefined) {
    if (!isNonEmptyString(body.title)) {
      errors.push('title is required and must be a non-empty string');
    }
  }

  if (isCreate || body.releaseYear !== undefined) {
    const year = Number(body.releaseYear);
    if (
      body.releaseYear === null ||
      body.releaseYear === '' ||
      !Number.isInteger(year) ||
      year < MIN_RELEASE_YEAR ||
      year > MAX_RELEASE_YEAR
    ) {
      errors.push(`releaseYear must be an integer between ${MIN_RELEASE_YEAR} and ${MAX_RELEASE_YEAR}`);
    }
  }

  if (isCreate || body.genre !== undefined) {
    if (!isNonEmptyString(body.genre)) {
      errors.push('genre is required and must be a non-empty string');
    }
  }

  if (isCreate || body.duration !== undefined) {
    const duration = Number(body.duration);
    if (
      body.duration === null ||
      body.duration === '' ||
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 1500
    ) {
      errors.push('duration must be a positive integer (minutes, 1-1500)');
    }
  }

  if (body.director !== undefined && body.director !== null && typeof body.director !== 'string') {
    errors.push('director must be a string or null');
  }

  if (body.posterUrl !== undefined && body.posterUrl !== null && body.posterUrl !== '') {
    if (typeof body.posterUrl !== 'string' || !isValidHttpUrl(body.posterUrl.trim())) {
      errors.push('posterUrl must be a valid http or https URL');
    }
  }

  if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') {
    errors.push('description must be a string or null');
  }

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !MOVIE_STATUSES.includes(body.status.toUpperCase())) {
      errors.push(`status must be one of: ${MOVIE_STATUSES.join(', ')}`);
    }
  }

  if (body.rating !== undefined && body.rating !== null) {
    const rating = Number(body.rating);
    if (typeof body.rating === 'boolean' || Number.isNaN(rating) || rating < 1 || rating > 10) {
      errors.push('rating must be a number between 1 and 10, or null');
    }
  }

  if (body.review !== undefined && body.review !== null && typeof body.review !== 'string') {
    errors.push('review must be a string or null');
  }

  if (body.isFavorite !== undefined && typeof body.isFavorite !== 'boolean') {
    errors.push('isFavorite must be a boolean');
  }

  if (body.watchedDate !== undefined && body.watchedDate !== null && body.watchedDate !== '') {
    if (!isValidIsoDate(body.watchedDate)) {
      errors.push('watchedDate must be a valid date string or null');
    }
  }

  return errors;
};

export const validateCreateMovie = (req, _res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const errors = validateCommonFields(req.body, { isCreate: true });
  if (errors.length > 0) {
    return next(new AppError(errors.join('; '), 400));
  }
  return next();
};

export const validateUpdateMovie = (req, _res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const errors = validateCommonFields(req.body, { isCreate: false });
  if (errors.length > 0) {
    return next(new AppError(errors.join('; '), 400));
  }
  return next();
};

export const validateStatusUpdate = (req, _res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const { status, watchedDate } = req.body;
  if (typeof status !== 'string' || !MOVIE_STATUSES.includes(status.toUpperCase())) {
    return next(new AppError(`status is required and must be one of: ${MOVIE_STATUSES.join(', ')}`, 400));
  }

  if (watchedDate !== undefined && watchedDate !== null && watchedDate !== '' && !isValidIsoDate(watchedDate)) {
    return next(new AppError('watchedDate must be a valid date string or null', 400));
  }

  return next();
};

export const validateReviewUpdate = (req, _res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a JSON object', 400));
  }

  const { rating, review } = req.body;
  if (rating === undefined && review === undefined) {
    return next(new AppError('At least one of rating or review must be provided', 400));
  }

  if (rating !== undefined && rating !== null) {
    const numRating = Number(rating);
    if (typeof rating === 'boolean' || Number.isNaN(numRating) || numRating < 1 || numRating > 10) {
      return next(new AppError('rating must be a number between 1 and 10, or null', 400));
    }
  }

  if (review !== undefined && review !== null && typeof review !== 'string') {
    return next(new AppError('review must be a string or null', 400));
  }

  return next();
};

export const validateFavoriteUpdate = (req, _res, next) => {
  if (req.body && req.body.isFavorite !== undefined && typeof req.body.isFavorite !== 'boolean') {
    return next(new AppError('isFavorite must be a boolean', 400));
  }
  return next();
};
