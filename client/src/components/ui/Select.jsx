import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import Field, { controlClass, describedBy } from './Field';

/** options: [{ value, label }] or strings */
const Select = forwardRef(function Select(
  { label, hint, error, required, className, id: idProp, options = [], placeholder, ...rest },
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
        <select
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={controlClass(error, 'min-h-touch cursor-pointer appearance-none py-2.5 pr-10')}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => {
            const opt = typeof o === 'string' ? { value: o, label: o } : o;
            return (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            );
          })}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-soft"
          aria-hidden="true"
        />
      </div>
    </Field>
  );
});

export default Select;
