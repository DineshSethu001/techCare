import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

/** items: [{ status, done, current, at }] */
export default function Timeline({ items, cancelled }) {
  return (
    <ol className="relative">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <li key={item.status} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && (
              <span
                className={cn(
                  'absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5',
                  item.done && items[i + 1]?.done
                    ? cancelled
                      ? 'bg-danger/40'
                      : 'bg-primary'
                    : 'bg-line',
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold',
                item.done &&
                  !item.current &&
                  (cancelled
                    ? 'border-danger/40 bg-danger-bg text-danger'
                    : 'border-primary bg-primary text-white'),
                item.current && 'border-primary bg-white text-primary-text ring-4 ring-primary/15',
                !item.done && 'border-line bg-white text-muted-soft',
              )}
              aria-hidden="true"
            >
              {item.done && !item.current ? <Check size={16} strokeWidth={3} /> : i + 1}
            </span>
            <div className="min-w-0 pt-1">
              <p className={cn('font-medium', item.done ? 'text-ink' : 'text-muted-soft')}>
                {item.status}
                {item.current && <span className="sr-only"> (current step)</span>}
                {!item.done && <span className="sr-only"> (not reached yet)</span>}
              </p>
              <p className="mt-0.5 text-xs text-muted-soft">
                {item.at
                  ? formatDateTime(item.at)
                  : item.current
                    ? 'Now'
                    : item.done
                      ? 'Done'
                      : 'Pending'}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
