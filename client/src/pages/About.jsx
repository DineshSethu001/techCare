import { BadgeCheck, Eye, HeartHandshake, ShieldCheck } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader, { SectionHeading } from '@/components/layout/PageHeader';
import { categories } from '@/data/categories';
import Button from '@/components/ui/Button';

const VALUES = [
  {
    icon: Eye,
    title: 'Transparency',
    text: 'You see the status of your request at every step, and you see the price before any work starts.',
  },
  {
    icon: BadgeCheck,
    title: 'Do it properly',
    text: 'Neat cabling, tested parts, clean installs. We fix the cause, not just the symptom.',
  },
  {
    icon: ShieldCheck,
    title: 'Respect your data',
    text: 'We only access what the job needs and recommend backups before any repair.',
  },
  {
    icon: HeartHandshake,
    title: 'Stay reachable',
    text: 'Questions after the job? Contact us. Completed work is covered by a service warranty.',
  },
];

export default function About() {
  useDocumentTitle('About us');
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Local IT experts who treat your technology like it’s our own"
        description="SKR Systems builds, repairs and looks after computers, networks and CCTV systems for homes and businesses, on-site or remotely."
      />

      <section className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading eyebrow="Who we are" title="One team for every piece of your IT" />
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
            <p>
              Most people juggle a different person for the laptop, the Wi-Fi and the cameras. We
              bring it together: one team that can assemble a PC, fix a network, install CCTV and
              keep an office running.
            </p>
            <p>
              Every job starts with an inspection and a clear quote. Once you approve, we get to
              work and keep your request updated so you never have to call to ask what is happening.
            </p>
            <p className="text-sm text-muted-soft">
              [ADD YOUR COMPANY STORY, YEAR FOUNDED AND SERVICE AREA HERE]
            </p>
          </div>
        </div>
        <ul className="grid gap-3 xs:grid-cols-2">
          {categories.map(({ icon: Icon, name, blurb, slug }) => (
            <li key={slug} className="card p-5">
              <Icon size={22} className="text-primary-text" aria-hidden="true" />
              <h3 className="mt-3 font-semibold text-ink">{name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="border-y border-line bg-white py-16 sm:py-20"
        aria-labelledby="values-title"
      >
        <div className="container-page">
          <SectionHeading
            id="values-title"
            eyebrow="How we work"
            title="What you can expect from us"
            align="center"
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="card p-6">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary-text"
                  aria-hidden="true"
                >
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-16 text-center sm:py-20">
        <h2 className="text-2xl font-bold sm:text-3xl">Have something that needs fixing?</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Book a service in a couple of minutes and track it online.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 xs:flex-row">
          <Button to="/request" size="lg">
            Get service
          </Button>
          <Button to="/contact" size="lg" variant="outline">
            Contact us
          </Button>
        </div>
      </section>
    </>
  );
}
