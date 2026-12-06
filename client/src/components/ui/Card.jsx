import { cn } from '@/utils/cn';

export default function Card({
  as: Tag = 'div',
  className,
  hover = false,
  navy = false,
  padded = true,
  children,
  ...rest
}) {
  return (
    <Tag
      className={cn(
        navy ? 'card-navy' : 'card',
        hover && 'card-hover',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, className, as: H = 'h2' }) {
  return (
    <div className={cn('mb-4 flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <H className="text-lg font-semibold text-ink">{title}</H>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
