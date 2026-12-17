import { AlertTriangle, RefreshCw } from 'lucide-react';

export const ErrorMessage = ({ message = 'Something went wrong.', onRetry }) => {
  return (
    <div
      role="alert"
      className="bg-[#243044]/80 border border-red-500/30 rounded-2xl p-6 text-center max-w-lg mx-auto my-8 shadow-lg"
    >
      <div className="w-12 h-12 rounded-full bg-red-500/15 flex items-center justify-center mx-auto mb-3">
        <AlertTriangle className="w-6 h-6 text-red-400" />
      </div>
      <h3 className="text-base font-semibold text-[#F9FAFB] mb-1">Unable to load data</h3>
      <p className="text-sm text-gray-300 mb-4">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#F40612] text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      )}
    </div>
  );
};
