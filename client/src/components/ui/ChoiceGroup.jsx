import { forwardRef, useId } from 'react';
import { cn } from '@/utils/cn';

/**
 * Radio group rendered as pills or cards. Uses real radio inputs, so it works
 * with react-hook-form `register` and keyboard arrow navigation.
 * options: [{ value, label, description?, icon? }]
 */
const ChoiceGroup = forwardRef(function ChoiceGroup(
  { legend, options, error, required, variant = 'pill', name, className, columns, value, ...rest },
  ref,
) {
  const id = useId();
  return (
    <fieldset className={className} aria-describedby={error ? `${id}-error` : undefined}>
      {legend && (
        <legend className="mb-2 text-sm font-medium text-ink">
          {legend}
          {required && (
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </legend>
      )}
      <div
        className={cn(
          variant === 'pill'
            ? 'flex flex-wrap gap-2'
            : cn('grid gap-3', columns ?? 'grid-cols-1 xs:grid-cols-2'),
        )}
      >
        {options.map((o, i) => {
          const Icon = o.icon;
          const optId = `${id}-${i}`;
          return (
            <div key={o.value} className="relative">
              {/* RHF's callback ref must receive every radio element of the group. */}
              <input
                ref={ref}
                type="radio"
                id={optId}
                name={name}
                value={o.value}
                className="peer sr-only"
                {...(value !== undefined ? { checked: value === o.value } : {})}
                {...rest}
              />
              <label
                htmlFor={optId}
                className={cn(
                  'flex cursor-pointer select-none transition-all',
                  'peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2',
                  variant === 'pill'
                    ? 'min-h-touch items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white'
                    : 'h-full items-start gap-3 rounded-card border border-line bg-white p-4 hover:border-primary/60 peer-checked:border-primary peer-checked:bg-primary-light/60 peer-checked:ring-1 peer-checked:ring-primary',
                )}
              >
                {Icon && (
                  <span
                    className={cn(
                      'flex shrink-0 items-center justify-center',
                      variant === 'card' &&
                        'h-10 w-10 rounded-xl bg-primary-light text-primary-text',
                    )}
                    aria-hidden="true"
                  >
                    <Icon size={variant === 'card' ? 20 : 16} />
                  </span>
                )}
                <span className="min-w-0">
                  <span className={cn('block', variant === 'card' && 'font-semibold text-ink')}>
                    {o.label}
                  </span>
                  {o.description && (
                    <span className="mt-0.5 block text-xs leading-snug text-muted">
                      {o.description}
                    </span>
                  )}
                </span>
              </label>
            </div>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
});

export default ChoiceGroup;
