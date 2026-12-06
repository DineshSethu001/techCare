import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ClipboardCheck, MapPin } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader from '@/components/layout/PageHeader';
import ServiceCard from '@/components/services/ServiceCard';
import Button from '@/components/ui/Button';
import { categoryById } from '@/data/categories';
import { serviceBySlug, servicesByCategory } from '@/data/services';
import NotFound from './NotFound';

export default function ServiceDetails() {
  const { slug } = useParams();
  const service = serviceBySlug(slug);
  useDocumentTitle(service?.name ?? 'Service not found');
  if (!service) return <NotFound />;

  const cat = categoryById(service.category);
  const related = servicesByCategory(service.category)
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3);

  return (
    <>
      <PageHeader eyebrow={service.category} title={service.name} description={service.short}>
        <nav aria-label="Breadcrumb" className="mt-6">
          <Link
            to={`/services?category=${cat?.slug ?? ''}`}
            className="inline-flex min-h-touch items-center gap-1.5 text-sm font-medium text-onnavy-muted hover:text-white"
          >
            <ArrowLeft size={16} aria-hidden="true" /> All {service.category} services
          </Link>
        </nav>
      </PageHeader>

      <section className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="card p-6 sm:p-8">
            <h2 className="text-xl font-semibold">About this service</h2>
            <p className="mt-3 leading-relaxed text-muted">
              {service.short} A technician first checks your setup and explains what is needed. You
              get a quote to approve before any work starts, and you can follow progress online with
              your request ID.
            </p>
            <h3 className="mt-8 text-lg font-semibold">What’s included</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {service.included.map((item) => (
                <li key={item} className="flex gap-2.5 text-[15px] text-ink">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card flex gap-4 p-6">
            <ClipboardCheck
              size={24}
              className="mt-0.5 shrink-0 text-primary-text"
              aria-hidden="true"
            />
            <p className="text-[15px] leading-relaxed text-muted">
              Parts and extra materials, if needed, are listed in your quote. Nothing is charged
              without your approval.
            </p>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Booking">
          <div className="card p-6">
            <dl className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin size={20} className="mt-0.5 text-primary-text" aria-hidden="true" />
                <div>
                  <dt className="text-sm text-muted">Service mode</dt>
                  <dd className="font-medium">{service.mode}</dd>
                </div>
              </div>
            </dl>
            <Button to={`/request?service=${service.slug}`} size="lg" fullWidth className="mt-6">
              Book this service
            </Button>
            <p className="mt-3 text-center text-xs text-muted-soft">
              You’ll get a quote to approve before any work starts.
            </p>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section
          className="border-t border-line bg-white py-12 sm:py-16"
          aria-labelledby="related-title"
        >
          <div className="container-page">
            <h2 id="related-title" className="text-2xl font-bold">
              Related services
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <li key={s.slug}>
                  <ServiceCard service={s} showCategory={false} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
