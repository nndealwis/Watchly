import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Film,
  Bookmark,
  CheckCircle2,
  Heart,
  BarChart3,
  X,
  Clapperboard,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All Movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched Movies', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

export const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-[#101827] border-r border-white/10 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#E50914] flex items-center justify-center shadow-lg shadow-[#E50914]/30">
              <Clapperboard className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-wider text-[#F9FAFB]">
              WATCH<span className="text-[#E50914]">LY</span>
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto" aria-label="Main Navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25'
                    : 'text-gray-400 hover:text-[#F9FAFB] hover:bg-[#243044]/70'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="bg-[#243044]/70 rounded-xl p-3.5 border border-white/5">
            <p className="text-xs font-semibold text-[#F9FAFB]">Personal Cinema Vault</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Track, rate & review your movie journey.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
