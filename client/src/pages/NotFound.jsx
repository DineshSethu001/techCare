import { Compass } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import Button from '@/components/ui/Button';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary-text"
        aria-hidden="true"
      >
        <Compass size={30} />
      </span>
      <h1 className="mt-6 text-3xl font-bold">We couldn’t find that page</h1>
      <p className="mt-2 max-w-md text-muted">The link may be broken or the page may have moved.</p>
      <div className="mt-7 flex flex-col gap-3 xs:flex-row">
        <Button to="/">Go home</Button>
        <Button to="/services" variant="outline">
          Browse services
        </Button>
      </div>
    </section>
  );
}
