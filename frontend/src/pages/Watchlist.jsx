import { useCallback, useEffect, useState } from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { movieApi } from '../api/movieApi.js';
import { MovieGrid } from '../components/MovieGrid.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';

const TABS = [
  { key: '', label: 'All Watchlist' },
  { key: 'PLANNED', label: 'Planned' },
  { key: 'WATCHING', label: 'Currently Watching' },
];

export const Watchlist = ({ onAddMovie, refreshKey }) => {
  const [activeTab, setActiveTab] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await movieApi.getWatchlist(activeTab ? { status: activeTab } : {});
      setMovies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist, refreshKey]);

  const handleToggleFavorite = async (movie) => {
    try {
      await movieApi.toggleFavorite(movie.id);
      showToast(
        movie.isFavorite ? 'Removed from favorites' : 'Added to favorites',
        'success'
      );
      fetchWatchlist();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (movie, nextStatus) => {
    try {
      await movieApi.updateStatus(movie.id, nextStatus);
      showToast(`"${movie.title}" moved to ${nextStatus.toLowerCase()}`, 'success');
      fetchWatchlist();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F9FAFB]">Watchlist</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Movies you plan to watch or are currently watching.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddMovie}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold transition-colors shadow-lg shadow-[#E50914]/25 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add to Watchlist
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key || 'all'}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/25'
                : 'bg-[#243044] text-gray-300 hover:text-white border border-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading watchlist..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchWatchlist} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your watchlist is empty"
          description="Add upcoming or in-progress movies to keep track of what to watch next."
          actionLabel="Add Movie"
          onAction={onAddMovie}
        />
      ) : (
        <MovieGrid
          movies={movies}
          onToggleFavorite={handleToggleFavorite}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};
