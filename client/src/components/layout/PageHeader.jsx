import { cn } from '@/utils/cn';

/** Navy banner at the top of inner pages. */
export default function PageHeader({ eyebrow, title, description, children, className }) {
  return (
    <section className={cn('on-navy relative overflow-hidden bg-navy text-onnavy', className)}>
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 bg-hero-glow opacity-70"
        aria-hidden="true"
      />
      <div className="container-page relative py-12 sm:py-16">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-wider text-[#8FB5FF]">{eyebrow}</p>
        )}
        <h1 className="mt-2 max-w-3xl text-3xl font-bold text-white sm:text-4xl lg:text-[44px] lg:leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-onnavy-muted sm:text-lg">
            {description}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  onNavy,
  className,
  id,
}) {
  return (
    <div className={cn(align === 'center' && 'mx-auto text-center', 'max-w-2xl', className)}>
      {eyebrow && (
        <p
          className={cn(
            'text-sm font-semibold uppercase tracking-wider',
            onNavy ? 'text-[#8FB5FF]' : 'text-primary-text',
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          'mt-2 text-2xl font-bold sm:text-3xl lg:text-[34px] lg:leading-tight',
          onNavy ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-3 text-base leading-relaxed',
            onNavy ? 'text-onnavy-muted' : 'text-muted',
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
