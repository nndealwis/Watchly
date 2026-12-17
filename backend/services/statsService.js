import { readMovies } from './fileStorage.js';

const roundToTwo = (value) => Math.round(value * 100) / 100;

const computeAverageRating = (movies) => {
  const rated = movies.filter((m) => typeof m.rating === 'number');
  if (rated.length === 0) return null;
  const sum = rated.reduce((acc, m) => acc + m.rating, 0);
  return roundToTwo(sum / rated.length);
};

/**
 * Computes high-level dashboard summary statistics.
 */
export const getDashboardStats = async () => {
  const movies = await readMovies();

  const statusCounts = {
    PLANNED: 0,
    WATCHING: 0,
    WATCHED: 0,
  };

  let favoritesCount = 0;
  let ratedMoviesCount = 0;
  let reviewedMoviesCount = 0;
  let totalWatchTimeMinutes = 0;
  let totalPlannedTimeMinutes = 0;

  for (const movie of movies) {
    if (movie.status in statusCounts) {
      statusCounts[movie.status] += 1;
    }
    if (movie.isFavorite) favoritesCount += 1;
    if (typeof movie.rating === 'number') ratedMoviesCount += 1;
    if (movie.review && movie.review.trim().length > 0) reviewedMoviesCount += 1;

    if (movie.status === 'WATCHED') {
      totalWatchTimeMinutes += movie.duration || 0;
    } else {
      totalPlannedTimeMinutes += movie.duration || 0;
    }
  }

  const recentWatched = movies
    .filter((m) => m.status === 'WATCHED' && m.watchedDate)
    .sort((a, b) => Date.parse(b.watchedDate) - Date.parse(a.watchedDate))
    .slice(0, 5);

  const recentAdded = [...movies]
    .sort((a, b) => Date.parse(b.addedDate) - Date.parse(a.addedDate))
    .slice(0, 5);

  return {
    totalMovies: movies.length,
    statusCounts,
    favoritesCount,
    ratedMoviesCount,
    reviewedMoviesCount,
    averageRating: computeAverageRating(movies),
    totalWatchTimeMinutes,
    totalPlannedTimeMinutes,
    recentWatched,
    recentAdded,
  };
};

/**
 * Computes detailed viewing analytics and breakdowns.
 */
export const getViewingStats = async () => {
  const movies = await readMovies();
  const watchedMovies = movies.filter((m) => m.status === 'WATCHED');

  const totalWatchTimeMinutes = watchedMovies.reduce((acc, m) => acc + (m.duration || 0), 0);
  const averageMovieDuration =
    watchedMovies.length > 0 ? roundToTwo(totalWatchTimeMinutes / watchedMovies.length) : 0;

  const genreMap = new Map();
  for (const movie of movies) {
    const genreKey = movie.genre || 'Uncategorized';
    if (!genreMap.has(genreKey)) {
      genreMap.set(genreKey, {
        genre: genreKey,
        count: 0,
        watchedCount: 0,
        totalDurationMinutes: 0,
        ratingSum: 0,
        ratedCount: 0,
      });
    }

    const entry = genreMap.get(genreKey);
    entry.count += 1;
    if (movie.status === 'WATCHED') {
      entry.watchedCount += 1;
      entry.totalDurationMinutes += movie.duration || 0;
    }
    if (typeof movie.rating === 'number') {
      entry.ratingSum += movie.rating;
      entry.ratedCount += 1;
    }
  }

  const genreBreakdown = Array.from(genreMap.values())
    .map((entry) => ({
      genre: entry.genre,
      count: entry.count,
      watchedCount: entry.watchedCount,
      totalDurationMinutes: entry.totalDurationMinutes,
      averageRating: entry.ratedCount > 0 ? roundToTwo(entry.ratingSum / entry.ratedCount) : null,
    }))
    .sort((a, b) => b.count - a.count);

  const ratingDistribution = {};
  for (let i = 1; i <= 10; i += 1) {
    ratingDistribution[String(i)] = 0;
  }
  for (const movie of movies) {
    if (typeof movie.rating === 'number') {
      const bucket = Math.min(10, Math.max(1, Math.round(movie.rating)));
      ratingDistribution[String(bucket)] += 1;
    }
  }

  const monthlyMap = new Map();
  for (const movie of watchedMovies) {
    if (!movie.watchedDate) continue;
    const date = new Date(movie.watchedDate);
    if (Number.isNaN(date.getTime())) continue;
    const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { month: monthKey, count: 0, totalDurationMinutes: 0 });
    }
    const bucket = monthlyMap.get(monthKey);
    bucket.count += 1;
    bucket.totalDurationMinutes += movie.duration || 0;
  }

  const monthlyWatchActivity = Array.from(monthlyMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  const topRatedMovies = movies
    .filter((m) => typeof m.rating === 'number')
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  const favoriteGenres = [...genreBreakdown]
    .filter((g) => g.watchedCount > 0)
    .sort((a, b) => b.watchedCount - a.watchedCount)
    .slice(0, 5)
    .map((g) => ({ genre: g.genre, watchedCount: g.watchedCount }));

  return {
    totalWatchedMovies: watchedMovies.length,
    totalWatchTimeMinutes,
    totalWatchTimeHours: roundToTwo(totalWatchTimeMinutes / 60),
    averageMovieDuration,
    averageRating: computeAverageRating(watchedMovies),
    genreBreakdown,
    ratingDistribution,
    monthlyWatchActivity,
    topRatedMovies,
    favoriteGenres,
  };
};
