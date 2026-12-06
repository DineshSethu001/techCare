import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import Button from '@/components/ui/Button';
import { categoryById } from '@/data/categories';

export default function ServiceCard({ service, headingLevel: H = 'h3', showCategory = true }) {
  const cat = categoryById(service.category);
  const Icon = cat?.icon;
  return (
    <article className="card card-hover flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start gap-3">
        {Icon && (
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary-text"
            aria-hidden="true"
          >
            <Icon size={20} />
          </span>
        )}
        <div className="min-w-0">
          {showCategory && (
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-soft">
              {service.category}
            </p>
          )}
          <H className="mt-0.5 text-[17px] font-semibold leading-snug text-ink">
            <Link to={`/services/${service.slug}`} className="hover:text-primary-text">
              {service.name}
            </Link>
          </H>
        </div>
      </div>
      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{service.short}</p>
      <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-soft">
        <MapPin size={14} aria-hidden="true" /> {service.mode}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Link
          to={`/services/${service.slug}`}
          className="inline-flex min-h-touch items-center text-sm font-semibold text-primary-text hover:underline"
          aria-label={`View details: ${service.name}`}
        >
          View details
        </Link>
        <Button
          to={`/request?service=${service.slug}`}
          size="sm"
          aria-label={`Book now: ${service.name}`}
        >
          Book now
        </Button>
      </div>
    </article>
  );
}
