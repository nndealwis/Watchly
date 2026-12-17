import { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { movieApi } from '../api/movieApi.js';
import { MovieGrid } from '../components/MovieGrid.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';

export const Favorites = ({ refreshKey }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await movieApi.getFavorites();
      setMovies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites, refreshKey]);

  const handleRemoveFavorite = async (movie) => {
    try {
      await movieApi.toggleFavorite(movie.id, false);
      showToast(`Removed "${movie.title}" from favorites`, 'success');
      fetchFavorites();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (movie, nextStatus) => {
    try {
      await movieApi.updateStatus(movie.id, nextStatus);
      showToast(`"${movie.title}" marked as ${nextStatus.toLowerCase()}`, 'success');
      fetchFavorites();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#F9FAFB]">Favorites</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Your all-time favorite films. Click the heart icon on any card to remove it.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading favorites..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchFavorites} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or details page to mark it as a favorite."
        />
      ) : (
        <MovieGrid
          movies={movies}
          onToggleFavorite={handleRemoveFavorite}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};
