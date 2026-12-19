import { Link } from 'react-router-dom';
import { Clock, IndianRupee, Mail, MapPin, Phone } from 'lucide-react';
import { categories } from '@/data/categories';
import { site } from '@/data/site';
import Logo from './Logo';

const linkCls =
  'inline-flex min-h-touch items-center text-onnavy-muted transition-colors hover:text-white';

export default function Footer() {
  return (
    <footer className="on-navy bg-navy-deep text-onnavy">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-onnavy-muted">
            PC assembly, computer repair, networking, CCTV installation and IT support, on-site or
            remote.
          </p>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Services
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/services?category=${c.slug}`} className={linkCls}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Company
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            {[
              ['/about', 'About us'],
              ['/request', 'Request a service'],
              ['/track', 'Track a request'],
              ['/faq', 'FAQ'],
              ['/contact', 'Contact us'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className={linkCls}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Get in touch
          </h2>
          <ul className="mt-3 space-y-1 text-sm text-onnavy-muted">
            <li className="flex min-h-touch items-center gap-3">
              <Phone size={18} className="shrink-0 text-[#6EA0FF]" aria-hidden="true" />
              <a
                href={site.phoneHref}
                className="inline-flex min-h-touch items-center hover:text-white"
              >
                {site.phone}
              </a>
            </li>
            <li className="flex min-h-touch items-center gap-3">
              <Mail size={18} className="shrink-0 text-[#6EA0FF]" aria-hidden="true" />
              <a
                href={`mailto:${site.email}`}
                className="inline-flex min-h-touch items-center break-all hover:text-white"
              >
                {site.email}
              </a>
            </li>
            <li className="flex min-h-touch items-center gap-3">
              <MapPin size={18} className="shrink-0 text-[#6EA0FF]" aria-hidden="true" />
              <span>{site.address}</span>
            </li>
            <li className="flex min-h-touch items-center gap-3">
              <Clock size={18} className="shrink-0 text-[#6EA0FF]" aria-hidden="true" />
              <span>{site.hours}</span>
            </li>
            <li className="flex min-h-touch items-center gap-3">
              <IndianRupee size={18} className="shrink-0 text-[#6EA0FF]" aria-hidden="true" />
              <span>Inspection charge: {site.inspectionCharge}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-line/60">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-onnavy-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <Link to="/admin/login" className="inline-flex min-h-touch items-center hover:text-white">
            Admin login
          </Link>
        </div>
      </div>
    </footer>
  );
}
