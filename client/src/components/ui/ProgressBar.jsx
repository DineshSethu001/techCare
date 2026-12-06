import { cn } from '@/utils/cn';

/** Segmented progress bar (8 steps by default). `current` is a 0-based step index. */
export default function ProgressBar({
  current,
  total = 8,
  cancelled = false,
  onNavy = false,
  className,
  label,
}) {
  const done = Math.min(total, Math.max(0, current + 1));
  return (
    <div className={className}>
      <div
        className="flex gap-1"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label ?? `Step ${done} of ${total}${cancelled ? ', cancelled' : ''}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              'h-2 flex-1 rounded-full transition-colors',
              i < done
                ? cancelled
                  ? 'bg-danger/60'
                  : 'bg-primary'
                : onNavy
                  ? 'bg-navy-line'
                  : 'bg-line',
            )}
          />
        ))}
      </div>
    </div>
  );
}
