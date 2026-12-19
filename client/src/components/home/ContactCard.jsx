import { Clock, IndianRupee, Mail, MapPin, Phone } from 'lucide-react';
import { site } from '@/data/site';
import Button from '@/components/ui/Button';

export default function ContactCard({ className = '' }) {
  const rows = [
    { icon: Phone, label: 'Phone', value: site.phone, href: site.phoneHref },
    { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { icon: MapPin, label: 'Address', value: site.address },
    { icon: Clock, label: 'Hours', value: site.hours },
    { icon: IndianRupee, label: 'Inspection charge', value: site.inspectionCharge },
  ];
  return (
    <aside
      className={`card-navy on-navy relative overflow-hidden p-6 sm:p-8 ${className}`}
      aria-labelledby="contact-card-title"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 bg-hero-glow opacity-70"
        aria-hidden="true"
      />
      <h2 id="contact-card-title" className="relative text-xl font-semibold text-white">
        Talk to a technician
      </h2>
      <p className="relative mt-1 text-sm text-onnavy-muted">
        Questions before you book? Reach us directly.
      </p>
      <dl className="relative mt-6 space-y-4">
        {rows.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="flex gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-[#6EA0FF]"
              aria-hidden="true"
            >
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <dt className="text-xs uppercase tracking-wide text-onnavy-muted">{label}</dt>
              <dd className="break-words font-medium text-white">
                {href ? (
                  <a href={href} className="hover:underline">
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="relative mt-7 grid gap-2 xs:grid-cols-2">
        <Button to="/request">Get service</Button>
        <Button to="/contact" variant="navy">
          Send a message
        </Button>
      </div>
    </aside>
  );
}
