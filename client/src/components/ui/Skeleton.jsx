import { cn } from '@/utils/cn';

export default function Skeleton({ className }) {
  return (
    <span
      className={cn('block animate-pulse rounded-lg bg-line/80', className)}
      aria-hidden="true"
    />
  );
}
