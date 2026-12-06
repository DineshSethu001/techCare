import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#1F66F0" />
      <path d="M11 13h18M20 13v15" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="29" cy="27.5" r="3" fill="#E8EEFA" />
    </svg>
  );
}

export default function Logo({ onNavy = true, className, to = '/' }) {
  return (
    <Link
      to={to}
      className={cn('inline-flex min-h-touch items-center gap-2.5 rounded-xl', className)}
      aria-label="TechCare home"
    >
      <LogoMark />
      <span
        className={cn(
          'font-display text-xl font-bold tracking-tight',
          onNavy ? 'text-white' : 'text-ink',
        )}
      >
        Tech<span className="text-[#6EA0FF]">Care</span>
      </span>
    </Link>
  );
}
