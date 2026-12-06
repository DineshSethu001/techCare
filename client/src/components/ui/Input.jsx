import { forwardRef, useId } from 'react';
import { cn } from '@/utils/cn';
import Field, { controlClass, describedBy } from './Field';

const Input = forwardRef(function Input(
  { label, hint, error, required, className, inputClassName, id: idProp, icon: Icon, ...rest },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Field
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={controlClass(error, cn('min-h-touch py-2.5', Icon && 'pl-10', inputClassName))}
          {...rest}
        />
      </div>
    </Field>
  );
});

export default Input;
