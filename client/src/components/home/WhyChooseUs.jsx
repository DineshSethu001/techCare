import { BadgeCheck, ListChecks, MonitorSmartphone, ShieldCheck } from 'lucide-react';
import { SectionHeading } from '@/components/layout/PageHeader';

const POINTS = [
  {
    icon: ListChecks,
    title: 'Track every step',
    text: 'Your request ID shows exactly where things stand, from booking to completion, with dated updates.',
  },
  {
    icon: BadgeCheck,
    title: 'Approve the price first',
    text: 'We inspect, then quote. Nothing is repaired or replaced until you say yes.',
  },
  {
    icon: MonitorSmartphone,
    title: 'At your door or online',
    text: 'On-site visits for installs and hardware, secure remote sessions for software and settings.',
  },
  {
    icon: ShieldCheck,
    title: 'Warranty on the work',
    text: 'Completed jobs carry a service warranty, shown on your tracking page and invoice.',
  },
];

export default function WhyChooseUs() {
  return (
    <section
      className="on-navy relative overflow-hidden bg-navy py-16 text-onnavy sm:py-20"
      aria-labelledby="why-title"
    >
      <div
        className="pointer-events-none absolute -left-40 bottom-0 h-[420px] w-[420px] bg-hero-glow opacity-60"
        aria-hidden="true"
      />
      <div className="container-page relative">
        <SectionHeading
          id="why-title"
          onNavy
          eyebrow="Why SKR Systems"
          title="Clear prices, honest updates, work that lasts"
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card-navy p-6 transition-colors hover:border-[#2A4A85]">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white"
                aria-hidden="true"
              >
                <Icon size={22} />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-onnavy-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
