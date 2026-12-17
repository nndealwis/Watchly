import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Clock, Calendar, Film } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';
import { RatingStars } from './RatingStars.jsx';
import { formatDuration } from '../utils/formatters.js';

export const MovieCard = ({ movie, onToggleFavorite, onStatusChange }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group bg-[#243044] border border-white/10 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:border-white/25 hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative aspect-[2/3] bg-[#101827] overflow-hidden">
        <Link to={`/movies/${movie.id}`} className="block w-full h-full">
          {movie.posterUrl && !imgError ? (
            <img
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#101827] to-[#243044]">
              <Film className="w-12 h-12 text-gray-600 mb-2" />
              <span className="text-xs font-medium text-gray-500 line-clamp-2">{movie.title}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#101827] via-transparent to-black/30 opacity-80" />
        </Link>

        <div className="absolute top-3 left-3">
          <StatusBadge status={movie.status} />
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(movie)}
            aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center border transition-all cursor-pointer ${
              movie.isFavorite
                ? 'bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-[#E50914]/30'
                : 'bg-black/50 border-white/15 text-gray-300 hover:text-white hover:bg-black/75'
            }`}
          >
            <Heart className={`w-4 h-4 ${movie.isFavorite ? 'fill-white' : ''}`} />
          </button>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-sm text-[11px] font-medium text-gray-200 border border-white/10">
            {movie.genre}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-sm text-[11px] font-medium text-gray-200 border border-white/10">
            <Clock className="w-3 h-3 text-gray-400" />
            {formatDuration(movie.duration)}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <Link
            to={`/movies/${movie.id}`}
            className="text-base font-bold text-[#F9FAFB] hover:text-[#E50914] transition-colors line-clamp-1"
          >
            {movie.title}
          </Link>
          <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {movie.releaseYear}
            </span>
            {movie.director && (
              <>
                <span>•</span>
                <span className="truncate">{movie.director}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <RatingStars rating={movie.rating} />

          {onStatusChange && (
            <select
              value={movie.status}
              onChange={(e) => onStatusChange(movie, e.target.value)}
              aria-label={`Change status for ${movie.title}`}
              className="text-xs px-2 py-1 rounded-lg bg-[#101827] border border-white/10 text-gray-200 focus:outline-none focus:border-[#E50914] cursor-pointer"
            >
              <option value="PLANNED">Planned</option>
              <option value="WATCHING">Watching</option>
              <option value="WATCHED">Watched</option>
            </select>
          )}
        </div>
      </div>
    </article>
  );
};
