import { CalendarCheck, CheckCheck, ClipboardCheck, Wrench } from 'lucide-react';
import { SectionHeading } from '@/components/layout/PageHeader';

const STEPS = [
  {
    icon: CalendarCheck,
    title: 'Book online',
    text: 'Tell us what is wrong and when suits you. You get a request ID instantly.',
  },
  {
    icon: ClipboardCheck,
    title: 'Inspect and quote',
    text: 'A technician checks the problem and sends a clear price for your approval.',
  },
  {
    icon: Wrench,
    title: 'Repair or install',
    text: 'Once you approve, we do the work, on-site, remotely or at our shop.',
  },
  {
    icon: CheckCheck,
    title: 'Done and closed',
    text: 'We test everything, confirm with you, and close the request with warranty.',
  },
];

export default function ProcessSteps() {
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="process-title">
      <SectionHeading
        id="process-title"
        eyebrow="How it works"
        title="Four simple steps"
        align="center"
      />
      <ol className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <span
          className="absolute left-[12%] right-[12%] top-7 hidden h-0.5 bg-gradient-to-r from-primary/10 via-primary/40 to-primary/10 lg:block"
          aria-hidden="true"
        />
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center"
          >
            <span
              className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-primary-text shadow-card"
              aria-hidden="true"
            >
              <Icon size={24} />
              <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                {i + 1}
              </span>
            </span>
            <div>
              <h3 className="text-lg font-semibold text-ink lg:mt-5">
                <span className="sr-only">Step {i + 1}: </span>
                {title}
              </h3>
              <p className="mt-1.5 max-w-xs text-[15px] leading-relaxed text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
