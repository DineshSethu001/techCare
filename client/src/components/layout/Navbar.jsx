import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { site } from '@/data/site';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import Button from '@/components/ui/Button';
import Logo from './Logo';

export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/track', label: 'Track request' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useLockBodyScroll(open);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="on-navy sticky top-0 z-40 border-b border-navy-line/70 bg-navy/95 backdrop-blur supports-[backdrop-filter]:bg-navy/85">
      <nav
        className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]"
        aria-label="Main"
      >
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-touch items-center rounded-xl px-3.5 text-[15px] font-medium transition-colors',
                    isActive ? 'bg-navy-card text-white' : 'text-onnavy-muted hover:text-white',
                  )
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Button to="/request" size="sm" className="hidden sm:inline-flex">
            Get service
          </Button>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-onnavy hover:bg-navy-card lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-navy-line lg:hidden"
          >
            <div className="container-page max-h-[calc(100dvh-4rem)] overflow-y-auto py-4">
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((l) => (
                  <li key={l.to}>
                    <NavLink
                      to={l.to}
                      end={l.end}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-[48px] items-center rounded-xl px-4 text-base font-medium',
                          isActive ? 'bg-navy-card text-white' : 'text-onnavy hover:bg-navy-card',
                        )
                      }
                    >
                      {l.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid gap-2 border-t border-navy-line pt-4">
                <Button to="/request" fullWidth size="lg">
                  Get service
                </Button>
                <Button href={site.phoneHref} variant="navy" fullWidth size="lg">
                  <Phone size={18} aria-hidden="true" /> Call {site.phone}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
