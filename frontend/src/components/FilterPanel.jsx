import { RotateCcw } from 'lucide-react';
import { COMMON_GENRES } from '../utils/formatters.js';

export const FilterPanel = ({ filters, onChange, onReset, availableGenres = [] }) => {
  const genres = Array.from(new Set([...COMMON_GENRES, ...availableGenres])).sort();

  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-[#243044] border border-white/10 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Genre</label>
        <select
          value={filters.genre || ''}
          onChange={(e) => handleField('genre', e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Status</label>
        <select
          value={filters.status || ''}
          onChange={(e) => handleField('status', e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
        >
          <option value="">All Statuses</option>
          <option value="PLANNED">Planned</option>
          <option value="WATCHING">Watching</option>
          <option value="WATCHED">Watched</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Release Year</label>
        <input
          type="number"
          min="1888"
          max={new Date().getFullYear() + 5}
          placeholder="e.g. 2024"
          value={filters.releaseYear || ''}
          onChange={(e) => handleField('releaseYear', e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] placeholder-gray-500 focus:outline-none focus:border-[#E50914]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Min Rating</label>
        <select
          value={filters.minRating || ''}
          onChange={(e) => handleField('minRating', e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
        >
          <option value="">Any Rating</option>
          {[9, 8, 7, 6, 5].map((r) => (
            <option key={r} value={r}>
              {r}+ Stars
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-400 mb-1">Sort By</label>
        <select
          value={`${filters.sortBy || 'addedDate'}:${filters.order || 'desc'}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split(':');
            onChange({ ...filters, sortBy, order });
          }}
          className="w-full px-3 py-2 rounded-xl bg-[#101827] border border-white/10 text-sm text-[#F9FAFB] focus:outline-none focus:border-[#E50914]"
        >
          <option value="addedDate:desc">Newest Added</option>
          <option value="addedDate:asc">Oldest Added</option>
          <option value="rating:desc">Highest Rated</option>
          <option value="releaseYear:desc">Newest Release</option>
          <option value="title:asc">Title (A–Z)</option>
          <option value="duration:desc">Longest Runtime</option>
        </select>
      </div>

      <div>
        <button
          type="button"
          onClick={onReset}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#101827] hover:bg-[#1a2438] border border-white/10 text-sm text-gray-300 font-medium transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>
    </div>
  );
};
