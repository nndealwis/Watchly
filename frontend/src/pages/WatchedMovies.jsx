import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Calendar, Clock, Film, Heart } from 'lucide-react';
import { movieApi } from '../api/movieApi.js';
import { RatingStars } from '../components/RatingStars.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { formatDate, formatDuration } from '../utils/formatters.js';

export const WatchedMovies = ({ refreshKey }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await movieApi.getHistory();
      setMovies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshKey]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#F9FAFB]">Watched Movies</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Your completed watch history with completion dates, ratings, and reviews.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading watch history..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchHistory} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No watched movies yet"
          description="Once you finish watching a movie and mark it as Watched, it will appear here."
        />
      ) : (
        <div className="space-y-4">
          {movies.map((movie) => (
            <article
              key={movie.id}
              className="bg-[#243044] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 hover:border-white/20 transition-colors shadow-lg"
            >
              <Link
                to={`/movies/${movie.id}`}
                className="w-24 h-36 rounded-xl bg-[#101827] overflow-hidden shrink-0 flex items-center justify-center border border-white/10"
              >
                {movie.posterUrl ? (
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <Film className="w-8 h-8 text-gray-600" />
                )}
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/movies/${movie.id}`}
                      className="text-lg font-bold text-[#F9FAFB] hover:text-[#E50914] transition-colors truncate"
                    >
                      {movie.title}
                    </Link>
                    {movie.isFavorite && (
                      <Heart className="w-4 h-4 text-[#E50914] fill-[#E50914] shrink-0" />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mt-1">
                    <span>{movie.releaseYear}</span>
                    <span>•</span>
                    <span>{movie.genre}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(movie.duration)}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      Watched {formatDate(movie.watchedDate)}
                    </span>
                  </div>

                  {movie.review && (
                    <p className="text-sm text-gray-300 mt-3 line-clamp-2 italic">
                      “{movie.review}”
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <RatingStars rating={movie.rating} size="sm" />
                  <Link
                    to={`/movies/${movie.id}`}
                    className="text-xs font-semibold text-[#E50914] hover:underline"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
