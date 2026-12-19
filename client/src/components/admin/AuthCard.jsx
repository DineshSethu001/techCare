import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '@/components/layout/Logo';

/** Small centred layout for the forgot / reset password pages. */
export default function AuthCard({ title, description, children }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="on-navy mb-8 inline-flex rounded-2xl bg-navy px-3 py-1">
          <Logo />
        </div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {description && <p className="mt-2 text-muted">{description}</p>}
        <div className="mt-6">{children}</div>
        <Link
          to="/admin/login"
          className="mt-6 inline-flex min-h-touch items-center gap-1.5 text-sm font-medium text-primary-text hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to admin login
        </Link>
      </div>
    </main>
  );
}
