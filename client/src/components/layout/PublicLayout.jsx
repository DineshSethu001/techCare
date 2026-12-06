import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageSpinner } from '@/components/ui/Spinner';
import { ClipboardList, Wrench } from 'lucide-react';
import Button from '@/components/ui/Button';
import Navbar from './Navbar';
import Footer from './Footer';

function MobileBottomBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgba(8,19,41,0.25)] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        <Button to="/request" size="sm" fullWidth className="whitespace-nowrap">
          <Wrench size={18} aria-hidden="true" /> Get service
        </Button>
        <Button to="/track" variant="outline" size="sm" fullWidth className="whitespace-nowrap">
          <ClipboardList size={18} aria-hidden="true" /> Track request
        </Button>
      </div>
    </div>
  );
}

export default function PublicLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-primary px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<PageSpinner />}>
          <Outlet />
        </Suspense>
      </main>
      <div className={isHome ? 'pb-[76px] md:pb-0' : undefined}>
        <Footer />
      </div>
      {isHome && <MobileBottomBar />}
    </div>
  );
}
