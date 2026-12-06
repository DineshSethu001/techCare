import { forwardRef, useId } from 'react';
import { cn } from '@/utils/cn';
import Field, { controlClass, describedBy } from './Field';

const Textarea = forwardRef(function Textarea(
  {
    label,
    hint,
    error,
    required,
    className,
    textareaClassName,
    id: idProp,
    rows = 4,
    tone,
    ...rest
  },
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
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={controlClass(
          error,
          cn(
            'resize-y py-3 leading-relaxed',
            tone === 'internal' && 'border-[#F2D58A] bg-warning-bg/70',
            textareaClassName,
          ),
        )}
        {...rest}
      />
    </Field>
  );
});

export default Textarea;
