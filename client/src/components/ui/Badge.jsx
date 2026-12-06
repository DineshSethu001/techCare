import { cn } from '@/utils/cn';
import { priorityTone, statusTone } from '@/utils/status';

const tones = {
  blue: 'bg-primary-light text-primary-text',
  indigo: 'bg-primary text-white',
  green: 'bg-success-bg text-success',
  amber: 'bg-warning-bg text-warning',
  red: 'bg-danger-bg text-danger',
  grey: 'bg-page text-muted border border-line',
  navy: 'bg-navy-card text-onnavy border border-navy-line',
};

export default function Badge({ tone = 'grey', className, children, dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

export const StatusBadge = ({ status, className }) => (
  <Badge tone={statusTone(status)} dot className={className}>
    {status}
  </Badge>
);

export const PriorityBadge = ({ priority }) => (
  <Badge tone={priorityTone[priority] ?? 'grey'}>{priority}</Badge>
);
