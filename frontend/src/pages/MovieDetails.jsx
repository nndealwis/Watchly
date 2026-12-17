import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Film,
  Heart,
  Trash2,
  User,
  MessageSquare,
} from 'lucide-react';
import { movieApi } from '../api/movieApi.js';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { RatingStars } from '../components/RatingStars.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, formatDuration } from '../utils/formatters.js';

export const MovieDetails = ({ onEditMovie, refreshKey, onMovieMutated }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchMovie = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await movieApi.getById(id);
      setMovie(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMovie();
  }, [fetchMovie, refreshKey]);

  const handleToggleFavorite = async () => {
    if (!movie) return;
    try {
      const updated = await movieApi.toggleFavorite(movie.id);
      setMovie(updated);
      showToast(
        updated.isFavorite ? 'Added to favorites' : 'Removed from favorites',
        'success'
      );
      onMovieMutated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (e) => {
    if (!movie) return;
    const nextStatus = e.target.value;
    try {
      const updated = await movieApi.updateStatus(movie.id, nextStatus);
      setMovie(updated);
      showToast(`Status updated to ${nextStatus.toLowerCase()}`, 'success');
      onMovieMutated?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!movie) return;
    setDeleting(true);
    try {
      await movieApi.remove(movie.id);
      showToast(`"${movie.title}" deleted`, 'success');
      onMovieMutated?.();
      navigate('/movies');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading movie details..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchMovie} />;
  if (!movie) return null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        to="/movies"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Movies
      </Link>

      <div className="bg-[#243044] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 sm:p-8">
          {/* Poster */}
          <div className="aspect-[2/3] rounded-2xl bg-[#101827] border border-white/10 overflow-hidden flex items-center justify-center">
            {movie.posterUrl ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-gray-500 p-6 text-center">
                <Film className="w-16 h-16 mb-2" />
                <span className="text-sm">{movie.title}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="md:col-span-2 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <StatusBadge status={movie.status} />
                    <span className="px-2.5 py-0.5 rounded-full bg-[#101827] border border-white/10 text-xs font-medium text-gray-300">
                      {movie.genre}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB]">
                    {movie.title}{' '}
                    <span className="text-gray-400 font-normal">({movie.releaseYear})</span>
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                    movie.isFavorite
                      ? 'bg-[#E50914] border-[#E50914] text-white'
                      : 'bg-[#101827] border-white/10 text-gray-300 hover:text-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${movie.isFavorite ? 'fill-white' : ''}`} />
                  {movie.isFavorite ? 'Favorited' : 'Favorite'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-400" />
                  {formatDuration(movie.duration)}
                </span>
                {movie.director && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-4 h-4 text-gray-400" />
                    Directed by <strong className="text-white">{movie.director}</strong>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  Added {formatDate(movie.addedDate)}
                </span>
                {movie.watchedDate && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <Calendar className="w-4 h-4" />
                    Watched {formatDate(movie.watchedDate)}
                  </span>
                )}
              </div>

              <div className="pt-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Synopsis
                </h2>
                <p className="text-sm text-gray-200 leading-relaxed">
                  {movie.description || 'No description provided for this movie.'}
                </p>
              </div>

              {/* Rating & Review */}
              <div className="bg-[#101827]/70 border border-white/10 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Personal Rating
                  </span>
                  <RatingStars rating={movie.rating} size="lg" />
                </div>
                <div className="pt-2 border-t border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Personal Review
                  </span>
                  <p className="text-sm text-gray-200 leading-relaxed">
                    {movie.review || 'No personal review written yet.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <label htmlFor="detail-status" className="text-xs font-semibold text-gray-400">
                  Status:
                </label>
                <select
                  id="detail-status"
                  value={movie.status}
                  onChange={handleStatusChange}
                  className="px-3 py-2 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914] cursor-pointer"
                >
                  <option value="PLANNED">Planned</option>
                  <option value="WATCHING">Watching</option>
                  <option value="WATCHED">Watched</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEditMovie(movie)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101827] hover:bg-[#1a2438] border border-white/10 text-sm font-medium text-gray-200 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/15 hover:bg-[#E50914] border border-red-500/30 text-sm font-semibold text-red-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Movie"
        message={`Are you sure you want to permanently remove "${movie.title}" from your collection?`}
        confirmLabel="Delete Movie"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
