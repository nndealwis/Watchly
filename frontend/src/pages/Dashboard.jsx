import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, CheckCircle2, Bookmark, Star, Plus, ArrowRight, BarChart3, Clock } from 'lucide-react';
import { statsApi } from '../api/statsApi.js';
import { movieApi } from '../api/movieApi.js';
import { StatCard } from '../components/StatCard.jsx';
import { MovieGrid } from '../components/MovieGrid.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDuration } from '../utils/formatters.js';

export const Dashboard = ({ onAddMovie, refreshKey }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await statsApi.getDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, refreshKey]);

  const handleToggleFavorite = async (movie) => {
    try {
      await movieApi.toggleFavorite(movie.id);
      showToast(
        movie.isFavorite ? 'Removed from favorites' : 'Added to favorites',
        'success'
      );
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (movie, nextStatus) => {
    try {
      await movieApi.updateStatus(movie.id, nextStatus);
      showToast(`"${movie.title}" marked as ${nextStatus.toLowerCase()}`, 'success');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchDashboard} />;

  const watchlistCount =
    (stats?.statusCounts?.PLANNED || 0) + (stats?.statusCounts?.WATCHING || 0);

  return (
    <div className="space-y-8">
      {/* Hero / Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#243044] via-[#1b2538] to-[#101827] border border-white/10 p-6 sm:p-8 shadow-xl">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E50914]/15 border border-[#E50914]/30 text-[#E50914] text-xs font-bold uppercase tracking-wider mb-3">
            Personal Cinema Hub
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB] tracking-tight">
            Welcome back to WATCHLY
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-2">
            Track your watchlist, log completed films, write personal reviews, and explore your
            viewing habits.
          </p>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={onAddMovie}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold transition-all shadow-lg shadow-[#E50914]/25 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Movie
            </button>
            <Link
              to="/watchlist"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101827] hover:bg-[#1a2438] text-gray-200 text-sm font-medium border border-white/10 transition-colors"
            >
              <Bookmark className="w-4 h-4 text-sky-400" />
              Open Watchlist
            </Link>
            <Link
              to="/statistics"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101827] hover:bg-[#1a2438] text-gray-200 text-sm font-medium border border-white/10 transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-[#FACC15]" />
              View Analytics
            </Link>
          </div>
        </div>
      </section>

      {/* Summary Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Movies"
          value={stats?.totalMovies ?? 0}
          subtitle={`${stats?.favoritesCount ?? 0} favorites`}
          icon={Film}
          accent="primary"
        />
        <StatCard
          title="Watched Movies"
          value={stats?.statusCounts?.WATCHED ?? 0}
          subtitle={`Watch time: ${formatDuration(stats?.totalWatchTimeMinutes ?? 0)}`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Watchlist"
          value={watchlistCount}
          subtitle={`${stats?.statusCounts?.WATCHING ?? 0} watching • ${stats?.statusCounts?.PLANNED ?? 0} planned`}
          icon={Bookmark}
          accent="sky"
        />
        <StatCard
          title="Average Rating"
          value={stats?.averageRating !== null && stats?.averageRating !== undefined ? `${stats.averageRating}/10` : '—'}
          subtitle={`${stats?.ratedMoviesCount ?? 0} rated movies`}
          icon={Star}
          accent="rating"
        />
      </section>

      {stats?.totalMovies === 0 ? (
        <EmptyState
          title="Your movie vault is empty"
          description="Add your first movie to start tracking your watchlist, ratings, and viewing statistics."
          actionLabel="Add Your First Movie"
          onAction={onAddMovie}
        />
      ) : (
        <>
          {/* Recently Added */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#F9FAFB]">Recently Added</h2>
              <Link
                to="/movies"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E50914] hover:underline"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {stats?.recentAdded?.length > 0 ? (
              <MovieGrid
                movies={stats.recentAdded}
                onToggleFavorite={handleToggleFavorite}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <p className="text-sm text-gray-400">No movies added yet.</p>
            )}
          </section>

          {/* Recently Watched */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <h2 className="text-lg font-bold text-[#F9FAFB]">Recently Watched</h2>
              </div>
              <Link
                to="/watched"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E50914] hover:underline"
              >
                Watch history <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {stats?.recentWatched?.length > 0 ? (
              <MovieGrid
                movies={stats.recentWatched}
                onToggleFavorite={handleToggleFavorite}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <div className="bg-[#243044]/50 border border-white/10 rounded-2xl p-6 text-sm text-gray-400">
                No completed movies yet. Mark a movie as Watched to see it here.
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
