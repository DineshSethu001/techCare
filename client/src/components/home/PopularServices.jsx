import { ArrowRight } from 'lucide-react';
import { popularServices } from '@/data/services';
import Button from '@/components/ui/Button';
import ServiceCard from '@/components/services/ServiceCard';
import { SectionHeading } from '@/components/layout/PageHeader';

export default function PopularServices() {
  return (
    <section className="border-y border-line bg-white py-16 sm:py-20" aria-labelledby="pop-title">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading id="pop-title" eyebrow="Popular" title="Most-booked services" />
          <Button to="/services" variant="outline" className="self-start sm:self-auto">
            All services <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularServices.map((s) => (
            <li key={s.slug}>
              <ServiceCard service={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
