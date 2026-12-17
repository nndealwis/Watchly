import crypto from 'node:crypto';
import { readMovies, mutateMovies } from './fileStorage.js';
import { AppError } from '../utils/AppError.js';
import { MOVIE_STATUSES } from '../middleware/validateMovie.js';

const normalizeOptionalString = (val) => {
  if (val === undefined || val === null) return null;
  const trimmed = String(val).trim();
  return trimmed.length > 0 ? trimmed : null;
};

const normalizeStatus = (status, fallback = 'PLANNED') => {
  if (!status) return fallback;
  const upper = String(status).trim().toUpperCase();
  return MOVIE_STATUSES.includes(upper) ? upper : fallback;
};

const resolveWatchedDate = (status, providedWatchedDate, existingWatchedDate = null) => {
  if (status !== 'WATCHED') {
    return null;
  }
  if (providedWatchedDate) {
    return new Date(providedWatchedDate).toISOString();
  }
  return existingWatchedDate || new Date().toISOString();
};

const applyFiltersAndSort = (movies, query = {}) => {
  let result = [...movies];

  const searchTerm = (query.search ?? query.q ?? '').toString().trim().toLowerCase();
  if (searchTerm) {
    result = result.filter((m) => {
      const haystacks = [m.title, m.director, m.genre, m.description]
        .filter(Boolean)
        .map((s) => s.toLowerCase());
      return haystacks.some((text) => text.includes(searchTerm));
    });
  }

  if (query.status) {
    const targetStatus = String(query.status).trim().toUpperCase();
    result = result.filter((m) => m.status === targetStatus);
  }

  if (query.genre) {
    const targetGenre = String(query.genre).trim().toLowerCase();
    result = result.filter((m) => m.genre && m.genre.toLowerCase() === targetGenre);
  }

  if (query.isFavorite !== undefined && query.isFavorite !== '') {
    const favBool = query.isFavorite === true || String(query.isFavorite).toLowerCase() === 'true';
    result = result.filter((m) => Boolean(m.isFavorite) === favBool);
  }

  if (query.minRating !== undefined && query.minRating !== '') {
    const min = Number(query.minRating);
    if (!Number.isNaN(min)) {
      result = result.filter((m) => m.rating !== null && m.rating >= min);
    }
  }

  if (query.maxRating !== undefined && query.maxRating !== '') {
    const max = Number(query.maxRating);
    if (!Number.isNaN(max)) {
      result = result.filter((m) => m.rating !== null && m.rating <= max);
    }
  }

  if (query.releaseYear !== undefined && query.releaseYear !== '') {
    const year = Number(query.releaseYear);
    if (!Number.isNaN(year)) {
      result = result.filter((m) => m.releaseYear === year);
    }
  }

  if (query.yearFrom !== undefined && query.yearFrom !== '') {
    const fromYear = Number(query.yearFrom);
    if (!Number.isNaN(fromYear)) {
      result = result.filter((m) => m.releaseYear >= fromYear);
    }
  }

  if (query.yearTo !== undefined && query.yearTo !== '') {
    const toYear = Number(query.yearTo);
    if (!Number.isNaN(toYear)) {
      result = result.filter((m) => m.releaseYear <= toYear);
    }
  }

  const sortBy = query.sortBy || 'addedDate';
  const order = String(query.order || 'desc').toLowerCase() === 'asc' ? 1 : -1;

  const allowedSortFields = ['addedDate', 'watchedDate', 'releaseYear', 'rating', 'title', 'duration'];
  const activeSort = allowedSortFields.includes(sortBy) ? sortBy : 'addedDate';

  result.sort((a, b) => {
    const valA = a[activeSort];
    const valB = b[activeSort];

    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;

    if (typeof valA === 'string' && typeof valB === 'string') {
      return valA.localeCompare(valB, undefined, { sensitivity: 'base' }) * order;
    }

    return (valA - valB) * order;
  });

  return result;
};

/**
 * Retrieves all movies with optional search, filter, and sort parameters.
 */
export const getAllMovies = async (query = {}) => {
  const movies = await readMovies();
  return applyFiltersAndSort(movies, query);
};

/**
 * Retrieves a single movie by its unique ID.
 */
export const getMovieById = async (id) => {
  const movies = await readMovies();
  const movie = movies.find((m) => m.id === id);
  if (!movie) {
    throw new AppError(`Movie with id '${id}' not found`, 404);
  }
  return movie;
};

/**
 * Creates and persists a new movie record.
 */
export const createMovie = async (payload) => {
  const status = normalizeStatus(payload.status, 'PLANNED');
  const now = new Date().toISOString();

  const newMovie = {
    id: crypto.randomUUID(),
    title: payload.title.trim(),
    releaseYear: Number(payload.releaseYear),
    genre: payload.genre.trim(),
    duration: Number(payload.duration),
    director: normalizeOptionalString(payload.director),
    posterUrl: normalizeOptionalString(payload.posterUrl),
    description: normalizeOptionalString(payload.description),
    status,
    rating: payload.rating !== undefined && payload.rating !== null ? Number(payload.rating) : null,
    review: normalizeOptionalString(payload.review),
    isFavorite: Boolean(payload.isFavorite ?? false),
    addedDate: now,
    watchedDate: resolveWatchedDate(status, payload.watchedDate),
  };

  return mutateMovies((movies) => ({
    movies: [...movies, newMovie],
    result: newMovie,
  }));
};

/**
 * Updates an existing movie record by ID.
 */
export const updateMovie = async (id, payload) => {
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const existing = movies[index];
    const nextStatus = payload.status !== undefined ? normalizeStatus(payload.status, existing.status) : existing.status;

    const updated = {
      ...existing,
      title: payload.title !== undefined ? payload.title.trim() : existing.title,
      releaseYear: payload.releaseYear !== undefined ? Number(payload.releaseYear) : existing.releaseYear,
      genre: payload.genre !== undefined ? payload.genre.trim() : existing.genre,
      duration: payload.duration !== undefined ? Number(payload.duration) : existing.duration,
      director: payload.director !== undefined ? normalizeOptionalString(payload.director) : existing.director,
      posterUrl: payload.posterUrl !== undefined ? normalizeOptionalString(payload.posterUrl) : existing.posterUrl,
      description: payload.description !== undefined ? normalizeOptionalString(payload.description) : existing.description,
      status: nextStatus,
      rating:
        payload.rating !== undefined
          ? payload.rating === null
            ? null
            : Number(payload.rating)
          : existing.rating,
      review: payload.review !== undefined ? normalizeOptionalString(payload.review) : existing.review,
      isFavorite: payload.isFavorite !== undefined ? Boolean(payload.isFavorite) : existing.isFavorite,
      watchedDate:
        payload.watchedDate !== undefined || payload.status !== undefined
          ? resolveWatchedDate(nextStatus, payload.watchedDate, existing.watchedDate)
          : existing.watchedDate,
    };

    const nextMovies = [...movies];
    nextMovies[index] = updated;

    return {
      movies: nextMovies,
      result: updated,
    };
  });
};

/**
 * Deletes a movie record by ID.
 */
export const deleteMovie = async (id) => {
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const [deleted] = movies.slice(index, index + 1);
    const nextMovies = movies.filter((m) => m.id !== id);

    return {
      movies: nextMovies,
      result: deleted,
    };
  });
};

/**
 * Retrieves watchlist movies (PLANNED and WATCHING).
 */
export const getWatchlist = async (query = {}) => {
  const movies = await readMovies();
  const watchlistOnly = movies.filter((m) => m.status === 'PLANNED' || m.status === 'WATCHING');
  return applyFiltersAndSort(watchlistOnly, query);
};

/**
 * Adds a movie directly to the watchlist (PLANNED or WATCHING).
 */
export const addToWatchlist = async (payload) => {
  const requestedStatus = normalizeStatus(payload.status, 'PLANNED');
  if (requestedStatus === 'WATCHED') {
    throw new AppError('Watchlist movies must have status PLANNED or WATCHING', 400);
  }
  return createMovie({ ...payload, status: requestedStatus });
};

/**
 * Removes a movie from the watchlist (only if its status is PLANNED or WATCHING).
 */
export const removeFromWatchlist = async (id) => {
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const target = movies[index];
    if (target.status === 'WATCHED') {
      throw new AppError('Cannot remove a WATCHED movie via watchlist endpoint', 400);
    }

    return {
      movies: movies.filter((m) => m.id !== id),
      result: target,
    };
  });
};

/**
 * Updates a movie's watching status and manages watchedDate accordingly.
 */
export const updateMovieStatus = async (id, status, watchedDate) => {
  const nextStatus = normalizeStatus(status);
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const existing = movies[index];
    const updated = {
      ...existing,
      status: nextStatus,
      watchedDate: resolveWatchedDate(nextStatus, watchedDate, existing.watchedDate),
    };

    const nextMovies = [...movies];
    nextMovies[index] = updated;

    return {
      movies: nextMovies,
      result: updated,
    };
  });
};

/**
 * Updates rating and/or personal review for a movie.
 */
export const updateMovieReview = async (id, { rating, review }) => {
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const existing = movies[index];
    const updated = {
      ...existing,
      rating: rating !== undefined ? (rating === null ? null : Number(rating)) : existing.rating,
      review: review !== undefined ? normalizeOptionalString(review) : existing.review,
    };

    const nextMovies = [...movies];
    nextMovies[index] = updated;

    return {
      movies: nextMovies,
      result: updated,
    };
  });
};

/**
 * Clears rating and personal review for a movie.
 */
export const deleteMovieReview = async (id) => {
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const updated = {
      ...movies[index],
      rating: null,
      review: null,
    };

    const nextMovies = [...movies];
    nextMovies[index] = updated;

    return {
      movies: nextMovies,
      result: updated,
    };
  });
};

/**
 * Retrieves all favorite movies.
 */
export const getFavoriteMovies = async (query = {}) => {
  const movies = await readMovies();
  const favorites = movies.filter((m) => Boolean(m.isFavorite));
  return applyFiltersAndSort(favorites, query);
};

/**
 * Toggles or explicitly sets isFavorite on a movie.
 */
export const updateFavoriteStatus = async (id, explicitFavorite) => {
  return mutateMovies((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      throw new AppError(`Movie with id '${id}' not found`, 404);
    }

    const existing = movies[index];
    const nextFavorite = typeof explicitFavorite === 'boolean' ? explicitFavorite : !existing.isFavorite;

    const updated = {
      ...existing,
      isFavorite: nextFavorite,
    };

    const nextMovies = [...movies];
    nextMovies[index] = updated;

    return {
      movies: nextMovies,
      result: updated,
    };
  });
};

/**
 * Retrieves watch history (WATCHED movies) sorted by watchedDate descending.
 */
export const getWatchHistory = async (query = {}) => {
  const movies = await readMovies();
  let watched = movies.filter((m) => m.status === 'WATCHED');

  if (query.from) {
    const fromTime = Date.parse(query.from);
    if (!Number.isNaN(fromTime)) {
      watched = watched.filter((m) => m.watchedDate && Date.parse(m.watchedDate) >= fromTime);
    }
  }

  if (query.to) {
    const toTime = Date.parse(query.to);
    if (!Number.isNaN(toTime)) {
      watched = watched.filter((m) => m.watchedDate && Date.parse(m.watchedDate) <= toTime);
    }
  }

  return applyFiltersAndSort(watched, {
    ...query,
    sortBy: query.sortBy || 'watchedDate',
    order: query.order || 'desc',
  });
};
