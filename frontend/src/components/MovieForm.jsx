import { useEffect, useState } from 'react';
import { X, Star, Heart } from 'lucide-react';
import { COMMON_GENRES } from '../utils/formatters.js';

const INITIAL_STATE = {
  title: '',
  releaseYear: new Date().getFullYear(),
  genre: 'Drama',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: '',
  review: '',
  isFavorite: false,
};

const isValidHttpUrl = (str) => {
  try {
    const parsed = new URL(str);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const MovieForm = ({ isOpen, initialData = null, isSubmitting = false, onClose, onSubmit }) => {
  const [form, setForm] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        title: initialData.title ?? '',
        releaseYear: initialData.releaseYear ?? new Date().getFullYear(),
        genre: initialData.genre ?? 'Drama',
        duration: initialData.duration ?? '',
        director: initialData.director ?? '',
        posterUrl: initialData.posterUrl ?? '',
        description: initialData.description ?? '',
        status: initialData.status ?? 'PLANNED',
        rating: initialData.rating ?? '',
        review: initialData.review ?? '',
        isFavorite: Boolean(initialData.isFavorite),
      });
    } else {
      setForm(INITIAL_STATE);
    }
    setErrors({});
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    const maxYear = new Date().getFullYear() + 5;

    if (!form.title.trim()) {
      nextErrors.title = 'Title is required.';
    }

    const year = Number(form.releaseYear);
    if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
      nextErrors.releaseYear = `Enter a valid year between 1888 and ${maxYear}.`;
    }

    if (!form.genre.trim()) {
      nextErrors.genre = 'Genre is required.';
    }

    const duration = Number(form.duration);
    if (!Number.isInteger(duration) || duration < 1 || duration > 1500) {
      nextErrors.duration = 'Duration must be a whole number between 1 and 1500 minutes.';
    }

    if (form.posterUrl.trim() && !isValidHttpUrl(form.posterUrl.trim())) {
      nextErrors.posterUrl = 'Poster URL must start with http:// or https://.';
    }

    if (form.rating !== '' && form.rating !== null) {
      const rating = Number(form.rating);
      if (Number.isNaN(rating) || rating < 1 || rating > 10) {
        nextErrors.rating = 'Rating must be between 1 and 10.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      releaseYear: Number(form.releaseYear),
      genre: form.genre.trim(),
      duration: Number(form.duration),
      director: form.director.trim() || null,
      posterUrl: form.posterUrl.trim() || null,
      description: form.description.trim() || null,
      status: form.status,
      rating: form.rating === '' || form.rating === null ? null : Number(form.rating),
      review: form.review.trim() || null,
      isFavorite: Boolean(form.isFavorite),
    };

    onSubmit(payload);
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-form-title"
    >
      <div className="bg-[#243044] border border-white/15 rounded-2xl max-w-2xl w-full shadow-2xl my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#101827]/60">
          <h2 id="movie-form-title" className="text-lg font-bold text-[#F9FAFB]">
            {isEditMode ? 'Edit Movie' : 'Add New Movie'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Movie Title <span className="text-[#E50914]">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Dune: Part Two"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              />
              {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Release Year <span className="text-[#E50914]">*</span>
              </label>
              <input
                type="number"
                value={form.releaseYear}
                onChange={(e) => updateField('releaseYear', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              />
              {errors.releaseYear && (
                <p className="text-xs text-red-400 mt-1">{errors.releaseYear}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Duration (minutes) <span className="text-[#E50914]">*</span>
              </label>
              <input
                type="number"
                value={form.duration}
                onChange={(e) => updateField('duration', e.target.value)}
                placeholder="e.g. 166"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              />
              {errors.duration && <p className="text-xs text-red-400 mt-1">{errors.duration}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Genre <span className="text-[#E50914]">*</span>
              </label>
              <select
                value={COMMON_GENRES.includes(form.genre) ? form.genre : 'Drama'}
                onChange={(e) => updateField('genre', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              >
                {COMMON_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {errors.genre && <p className="text-xs text-red-400 mt-1">{errors.genre}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Watch Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              >
                <option value="PLANNED">Planned</option>
                <option value="WATCHING">Watching</option>
                <option value="WATCHED">Watched</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">Director</label>
              <input
                type="text"
                value={form.director}
                onChange={(e) => updateField('director', e.target.value)}
                placeholder="e.g. Denis Villeneuve"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#FACC15]" />
                Personal Rating (1–10)
              </label>
              <input
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={form.rating}
                onChange={(e) => updateField('rating', e.target.value)}
                placeholder="Optional (1-10)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              />
              {errors.rating && <p className="text-xs text-red-400 mt-1">{errors.rating}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">Poster URL</label>
              <input
                type="url"
                value={form.posterUrl}
                onChange={(e) => updateField('posterUrl', e.target.value)}
                placeholder="https://image.tmdb.org/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
              />
              {errors.posterUrl && <p className="text-xs text-red-400 mt-1">{errors.posterUrl}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Brief synopsis or notes..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914] resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-300 mb-1">Personal Review</label>
              <textarea
                rows={3}
                value={form.review}
                onChange={(e) => updateField('review', e.target.value)}
                placeholder="Your thoughts on the film..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914] resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={(e) => updateField('isFavorite', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#E50914]"
                />
                <Heart
                  className={`w-4 h-4 ${
                    form.isFavorite ? 'text-[#E50914] fill-[#E50914]' : 'text-gray-400'
                  }`}
                />
                <span className="text-sm font-medium text-gray-200">Mark as Favorite</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-[#101827] hover:bg-[#1a2438] text-gray-300 text-sm font-medium border border-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold transition-colors shadow-lg shadow-[#E50914]/25 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add Movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
