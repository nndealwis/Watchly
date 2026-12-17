import { Film } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading movies...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4" role="status" aria-live="polite">
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#243044] border-t-[#E50914] animate-spin" />
        <Film className="w-5 h-5 text-[#E50914] absolute" />
      </div>
      <p className="text-sm text-gray-400 font-medium">{label}</p>
    </div>
  );
};
