import { cn } from '@/utils/cn';

/** Filter tabs (buttons with aria-pressed). tabs: [{ key, label, count? }] */
export default function Tabs({ tabs, value, onChange, label, className, onNavy }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('-mx-1 flex gap-1 overflow-x-auto px-1 pb-1', className)}
    >
      {tabs.map((t) => {
        const active = t.key === value;
        return (
          <button
            key={t.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.key)}
            className={cn(
              'inline-flex min-h-touch shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors',
              active
                ? 'bg-navy text-white'
                : onNavy
                  ? 'text-onnavy-muted hover:bg-navy-card hover:text-white'
                  : 'text-muted hover:bg-white hover:text-ink',
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-xs',
                  active ? 'bg-white/15 text-white' : 'bg-line/70 text-muted',
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
