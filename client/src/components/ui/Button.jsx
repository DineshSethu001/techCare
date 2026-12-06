import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import Spinner from './Spinner';

const variants = {
  primary: 'bg-primary text-white shadow-sm hover:bg-primary-hover',
  secondary: 'bg-primary-light text-primary-text hover:bg-[#D8E5FF]',
  outline: 'border border-line bg-white text-ink hover:border-primary hover:text-primary-text',
  ghost: 'text-muted hover:bg-page hover:text-ink',
  navy: 'border border-navy-line text-onnavy hover:bg-navy-card',
  white: 'bg-white text-navy hover:bg-primary-light',
  danger: 'bg-danger text-white hover:bg-[#991B1B]',
  'danger-outline': 'border border-danger/30 bg-white text-danger hover:bg-danger-bg',
};

const sizes = {
  sm: 'min-h-touch px-3.5 text-sm gap-1.5',
  md: 'min-h-touch px-5 text-[15px] gap-2',
  lg: 'min-h-[52px] px-6 text-base gap-2',
  icon: 'h-11 w-11 justify-center p-0',
};

/**
 * Renders a <Link> when `to` is given, an <a> for `href`, otherwise a <button>.
 */
const Button = forwardRef(function Button(
  {
    to,
    href,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    className,
    children,
    type,
    fullWidth,
    ...rest
  },
  ref,
) {
  const classes = cn(
    'inline-flex select-none items-center justify-center rounded-xl font-semibold transition-colors duration-200',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    className,
  );
  const content = (
    <>
      {loading && <Spinner size={16} className="text-current" label="" />}
      {children}
    </>
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
});

export default Button;
