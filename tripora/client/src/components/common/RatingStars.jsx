import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 0, size = 'sm', interactive = false, onRate = null, showNumber = false }) => {
  const numRating = Number(rating) || 0;
  const starSizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const currentSize = starSizes[size] || starSizes.sm;

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRate && onRate(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
          >
            <Star
              className={`${currentSize} ${
                star <= Math.round(numRating)
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-100 text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
      {showNumber && (
        <span className="text-xs font-bold text-slate-700 ml-1">
          {numRating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default RatingStars;