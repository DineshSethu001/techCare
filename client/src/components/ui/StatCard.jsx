import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

const tones = {
  navy: 'bg-navy text-white',
  blue: 'bg-primary-light text-primary-text',
  indigo: 'bg-primary text-white',
  amber: 'bg-warning-bg text-warning',
  green: 'bg-success-bg text-success',
  red: 'bg-danger-bg text-danger',
};

export default function StatCard({ label, value, icon: Icon, tone = 'blue', to, loading }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon && (
          <span
            className={cn('flex h-10 w-10 items-center justify-center rounded-xl', tones[tone])}
            aria-hidden="true"
          >
            <Icon size={20} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-ink">
        {loading ? (
          <span className="inline-block h-8 w-14 animate-pulse rounded-lg bg-line align-middle" />
        ) : (
          value
        )}
        {loading && <span className="sr-only">Loading</span>}
      </p>
    </>
  );
  const cls = 'card block p-5';
  return to ? (
    <Link to={to} className={cn(cls, 'card-hover')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
