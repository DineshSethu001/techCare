import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#1F66F0" />
      <path
        d="M27 13.5c-1.2-1.6-3.4-2.5-6-2.5-3.6 0-6 1.9-6 4.6 0 6.2 12 3.4 12 9.6 0 2.8-2.6 4.8-6.3 4.8-2.8 0-5.2-1-6.7-2.8"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="30.5" cy="30" r="2.6" fill="#E8EEFA" />
    </svg>
  );
}

export default function Logo({ onNavy = true, className, to = '/' }) {
  return (
    <Link
      to={to}
      className={cn('inline-flex min-h-touch items-center gap-2.5 rounded-xl', className)}
      aria-label="SKR Systems home"
    >
      <LogoMark />
      <span
        className={cn(
          'font-display text-xl font-bold tracking-tight',
          onNavy ? 'text-white' : 'text-ink',
        )}
      >
        SKR <span className="text-[#6EA0FF]">Systems</span>
      </span>
    </Link>
  );
}
