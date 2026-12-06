import { cn } from '@/utils/cn';

/** Label + control + hint/error wiring shared by Input, Select and Textarea. */
export default function Field({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
  labelClassName,
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className={cn('text-sm font-medium text-ink', labelClassName)}>
          {label}
          {required && (
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export const controlClass = (error, extra) =>
  cn(
    'w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink placeholder:text-muted-soft/80',
    'transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 focus-visible:ring-offset-0',
    'disabled:cursor-not-allowed disabled:bg-page',
    error ? 'border-danger' : 'border-line hover:border-[#C9D3E5]',
    extra,
  );

export const describedBy = (id, hint, error) =>
  [error && `${id}-error`, hint && !error && `${id}-hint`].filter(Boolean).join(' ') || undefined;
