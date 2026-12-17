import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Film } from 'lucide-react';
import { movieApi } from '../api/movieApi.js';
import { SearchBar } from '../components/SearchBar.jsx';
import { FilterPanel } from '../components/FilterPanel.jsx';
import { MovieGrid } from '../components/MovieGrid.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';

const DEFAULT_FILTERS = {
  search: '',
  genre: '',
  status: '',
  releaseYear: '',
  minRating: '',
  sortBy: 'addedDate',
  order: 'desc',
};

export const AllMovies = ({ onAddMovie, refreshKey }) => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, search: initialSearch });
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== filters.search) {
      setFilters((prev) => ({ ...prev, search: urlSearch }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await movieApi.getAll(filters);
      setMovies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMovies();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchMovies, refreshKey]);

  const availableGenres = useMemo(
    () => Array.from(new Set(movies.map((m) => m.genre).filter(Boolean))),
    [movies]
  );

  const handleToggleFavorite = async (movie) => {
    try {
      await movieApi.toggleFavorite(movie.id);
      showToast(
        movie.isFavorite ? 'Removed from favorites' : 'Added to favorites',
        'success'
      );
      fetchMovies();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (movie, nextStatus) => {
    try {
      await movieApi.updateStatus(movie.id, nextStatus);
      showToast(`"${movie.title}" updated to ${nextStatus.toLowerCase()}`, 'success');
      fetchMovies();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F9FAFB]">All Movies</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Browse, search, and filter your entire movie collection.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddMovie}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold transition-colors shadow-lg shadow-[#E50914]/25 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Movie
        </button>
      </div>

      <SearchBar
        value={filters.search}
        onChange={(val) => setFilters((prev) => ({ ...prev, search: val }))}
      />

      <FilterPanel
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
        availableGenres={availableGenres}
      />

      {loading ? (
        <LoadingSpinner label="Fetching movies..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchMovies} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Film}
          title="No matching movies"
          description="Try adjusting your search or filter criteria, or add a new movie."
          actionLabel="Add Movie"
          onAction={onAddMovie}
        />
      ) : (
        <>
          <p className="text-xs font-medium text-gray-400">
            Showing <span className="text-[#F9FAFB] font-semibold">{movies.length}</span>{' '}
            {movies.length === 1 ? 'movie' : 'movies'}
          </p>
          <MovieGrid
            movies={movies}
            onToggleFavorite={handleToggleFavorite}
            onStatusChange={handleStatusChange}
          />
        </>
      )}
    </div>
  );
};
