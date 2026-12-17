import { Film } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Film,
  title = 'No movies found',
  description = 'Start building your collection by adding a movie.',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="bg-[#243044]/50 border border-white/10 rounded-2xl p-10 text-center max-w-lg mx-auto my-8">
      <div className="w-14 h-14 rounded-2xl bg-[#101827] border border-white/10 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-[#F9FAFB] mb-1.5">{title}</h3>
      <p className="text-sm text-gray-400 mb-6">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-semibold transition-all shadow-lg shadow-[#E50914]/20 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
