import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HelpCircle, Phone } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader from '@/components/layout/PageHeader';
import ServiceCard from '@/components/services/ServiceCard';
import Button from '@/components/ui/Button';
import { categories, categoryBySlug } from '@/data/categories';
import { servicesByCategory } from '@/data/services';
import { site } from '@/data/site';
import { cn } from '@/utils/cn';

function NotSureCard() {
  return (
    <aside className="card-navy on-navy p-6" aria-labelledby="not-sure-title">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white"
        aria-hidden="true"
      >
        <HelpCircle size={22} />
      </span>
      <h2 id="not-sure-title" className="mt-4 text-lg font-semibold text-white">
        Not sure what you need?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-onnavy-muted">
        Describe the problem in your own words. A technician will work out the right service and
        quote before doing anything.
      </p>
      <div className="mt-5 grid gap-2">
        <Button to="/request" fullWidth>
          Describe the problem
        </Button>
        <Button href={site.phoneHref} variant="navy" fullWidth>
          <Phone size={16} aria-hidden="true" /> {site.phone}
        </Button>
      </div>
    </aside>
  );
}

export default function Services() {
  const [params, setParams] = useSearchParams();
  const active = categoryBySlug(params.get('category')) ?? categories[0];
  const list = servicesByCategory(active.id);
  const tabsRef = useRef(null);
  useDocumentTitle(`${active.name} services`);

  // Keep the active tab visible when the strip scrolls horizontally on phones.
  useEffect(() => {
    tabsRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [active.slug]);

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Services for every device, network and camera"
        description="Choose a category to see what we offer. Every job starts with an inspection and a quote you approve."
      />

      <div className="sticky top-16 z-30 border-b border-line bg-page/95 backdrop-blur lg:top-[72px]">
        <div className="container-page">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Service categories"
            className="-mx-1 flex gap-1 overflow-x-auto px-1 py-2"
          >
            {categories.map((c) => {
              const selected = c.slug === active.slug;
              const Icon = c.icon;
              return (
                <button
                  key={c.slug}
                  type="button"
                  role="tab"
                  id={`tab-${c.slug}`}
                  aria-selected={selected}
                  aria-controls="services-panel"
                  onClick={() => setParams({ category: c.slug }, { replace: true })}
                  className={cn(
                    'inline-flex min-h-touch shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors',
                    selected ? 'bg-navy text-white' : 'text-muted hover:bg-white hover:text-ink',
                  )}
                >
                  <Icon size={18} aria-hidden="true" />
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="container-page grid gap-8 py-10 sm:py-14 lg:grid-cols-[1fr_300px]">
        <div id="services-panel" role="tabpanel" aria-labelledby={`tab-${active.slug}`}>
          <h2 className="text-2xl font-bold">{active.name}</h2>
          <p className="mt-1 text-muted">{active.blurb}</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
            {list.map((s) => (
              <li key={s.slug}>
                <ServiceCard service={s} showCategory={false} />
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:sticky lg:top-40 lg:self-start">
          <NotSureCard />
        </div>
      </section>
    </>
  );
}
