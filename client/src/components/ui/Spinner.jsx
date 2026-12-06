import { cn } from '@/utils/cn';

export default function Spinner({ size = 20, className, label = 'Loading' }) {
  return (
    <span role={label ? 'status' : undefined} className={cn('inline-flex text-primary', className)}>
      <svg
        className="animate-spin"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}

export function PageSpinner({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner size={32} label={label} />
    </div>
  );
}
