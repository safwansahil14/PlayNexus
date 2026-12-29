import { useState } from 'react';
import { Star, StarHalf } from 'lucide-react';

interface Props {
  rating?: number;
  size?: number;
  showValue?: boolean;
  interactive?: boolean;
  onChange?: (value: number) => void;
}

export function RatingStars({ rating, size = 14, showValue = false, interactive = false, onChange }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const effective = interactive ? hover ?? rating ?? 0 : rating ?? 0;

  return (
    <span className="inline-flex items-center gap-1.5" title={rating ? `${rating.toFixed(1)} out of 5` : 'Not yet rated'}>
      <span className="inline-flex" onMouseLeave={() => interactive && setHover(null)}>
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = effective >= i;
          const half = !filled && effective >= i - 0.5;
          const StarComp = filled ? Star : half ? StarHalf : Star;
          return (
            <button
              key={i}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange?.(i)}
              onMouseEnter={() => interactive && setHover(i)}
              className={interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'}
              aria-label={interactive ? `Rate ${i} stars` : undefined}
            >
              <StarComp
                size={size}
                className={
                  filled || half
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-night-700 text-night-700'
                }
              />
            </button>
          );
        })}
      </span>
      {showValue && (
        <span className="text-xs font-semibold text-white/80">
          {rating ? rating.toFixed(1) : 'Not yet rated'}
        </span>
      )}
    </span>
  );
}
