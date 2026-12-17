export const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'primary' }) => {
  const accentStyles = {
    primary: 'bg-[#E50914]/15 text-[#E50914] border-[#E50914]/25',
    rating: 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/25',
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    sky: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
  };

  return (
    <div className="bg-[#243044] border border-white/10 rounded-2xl p-5 shadow-lg hover:border-white/20 transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#F9FAFB] mt-1.5 tabular-nums">
            {value}
          </p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
              accentStyles[accent] || accentStyles.primary
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
};
