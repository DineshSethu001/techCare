import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader from '@/components/layout/PageHeader';
import Accordion from '@/components/ui/Accordion';
import ContactCard from '@/components/home/ContactCard';
import { faqs } from '@/data/faqs';

export default function Faq() {
  useDocumentTitle('FAQ');
  return (
    <>
      <PageHeader
        eyebrow="FAQ"
        title="Frequently asked questions"
        description="Quick answers about booking, pricing, tracking and warranty."
      />
      <section className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-10">
          {faqs.map((group) => (
            <div key={group.topic}>
              <h2 className="text-xl font-semibold">{group.topic}</h2>
              <Accordion items={group.items} className="mt-4" />
            </div>
          ))}
        </div>
        <ContactCard className="lg:sticky lg:top-24" />
      </section>
    </>
  );
}
