import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { allFaqs } from '@/data/faqs';
import Accordion from '@/components/ui/Accordion';
import { SectionHeading } from '@/components/layout/PageHeader';
import ContactCard from './ContactCard';

export default function FaqContact() {
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="faq-title">
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div>
          <SectionHeading id="faq-title" eyebrow="FAQ" title="Common questions" />
          <Accordion items={allFaqs.slice(0, 5)} defaultOpen={0} className="mt-8" />
          <Link
            to="/faq"
            className="mt-5 inline-flex min-h-touch items-center gap-1.5 font-semibold text-primary-text hover:underline"
          >
            See all questions <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ContactCard className="lg:sticky lg:top-24" />
      </div>
    </section>
  );
}
