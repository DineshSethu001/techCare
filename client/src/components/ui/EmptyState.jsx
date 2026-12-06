import { Inbox } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  compact,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'px-4 py-8' : 'px-6 py-14',
        className,
      )}
    >
      <span
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary-text"
        aria-hidden="true"
      >
        <Icon size={26} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
