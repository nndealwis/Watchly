import { Star } from 'lucide-react';

export const RatingStars = ({ rating, max = 10, showNumeric = true, size = 'sm' }) => {
  if (rating === null || rating === undefined) {
    return <span className="text-xs text-gray-500 italic">Not rated</span>;
  }

  const numeric = Number(rating);
  const starCount = 5;
  const filledStars = (numeric / max) * starCount;
  const iconSize = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`Rated ${numeric} out of ${max}`}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: starCount }, (_, i) => {
          const isFilled = i + 0.5 <= filledStars;
          return (
            <Star
              key={i}
              className={`${iconSize} ${
                isFilled ? 'text-[#FACC15] fill-[#FACC15]' : 'text-gray-600'
              }`}
            />
          );
        })}
      </div>
      {showNumeric && (
        <span className="text-xs font-bold text-[#FACC15] tabular-nums">
          {numeric}/{max}
        </span>
      )}
    </div>
  );
};
