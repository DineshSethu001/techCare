import { AlertTriangle, RefreshCw } from 'lucide-react';
import { getErrorMessage } from '@/utils/errors';
import { cn } from '@/utils/cn';
import Button from './Button';

export default function ErrorState({
  error,
  onRetry,
  title = 'Could not load this',
  className,
  compact,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'px-4 py-8' : 'px-6 py-14',
        className,
      )}
    >
      <span
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-bg text-danger"
        aria-hidden="true"
      >
        <AlertTriangle size={26} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  );
}

export function Alert({ tone = 'red', title, children, className }) {
  const tones = {
    red: 'border-danger/25 bg-danger-bg text-danger',
    amber: 'border-[#F2D58A] bg-warning-bg text-warning',
    green: 'border-success/25 bg-success-bg text-success',
    blue: 'border-primary/20 bg-primary-light text-primary-text',
  };
  return (
    <div
      role={tone === 'red' ? 'alert' : 'status'}
      className={cn('rounded-xl border px-4 py-3 text-sm', tones[tone], className)}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
    </div>
  );
}
