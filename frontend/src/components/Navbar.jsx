import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Plus, Search } from 'lucide-react';

export const Navbar = ({ onMenuClick, onAddMovie }) => {
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/movies?search=${encodeURIComponent(q)}` : '/movies');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#101827]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl bg-[#243044] text-gray-300 hover:text-white cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Quick search movies..."
            aria-label="Quick search movies"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#243044] border border-white/10 text-sm text-[#F9FAFB] placeholder-gray-400 focus:outline-none focus:border-[#E50914] transition-colors"
          />
        </form>
      </div>

      <button
        type="button"
        onClick={onAddMovie}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold transition-all shadow-lg shadow-[#E50914]/25 shrink-0 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden sm:inline">Add Movie</span>
      </button>
    </header>
  );
};
