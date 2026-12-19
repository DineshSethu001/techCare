import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Alert, Button, Input, PageSpinner } from '@/components/ui';
import Logo from '@/components/layout/Logo';
import { getErrorMessage } from '@/utils/errors';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
});

/** Only allow redirects back into the admin area. */
const safeNext = (n) =>
  n && n.startsWith('/admin') && !n.startsWith('//') && !n.startsWith('/admin/login')
    ? n
    : '/admin';

export default function Login() {
  useDocumentTitle('Admin login');
  const { status, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const next = safeNext(params.get('next'));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false },
  });

  if (status === 'loading') return <PageSpinner />;
  if (status === 'authed') return <Navigate to={next} replace />;

  const onSubmit = async (values) => {
    setError('');
    try {
      await login(values);
      navigate(next, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not sign in. Please try again.'));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section
        className="on-navy relative hidden overflow-hidden bg-navy p-12 text-onnavy lg:flex lg:flex-col"
        aria-label="SKR Systems"
      >
        <div
          className="pointer-events-none absolute -bottom-40 -left-40 h-[560px] w-[560px] bg-hero-glow"
          aria-hidden="true"
        />
        <Logo />
        <div className="relative mt-auto max-w-md">
          <p className="font-display text-4xl font-bold leading-tight text-white">
            Your Technology, Our Responsibility.
          </p>
          <p className="mt-4 text-onnavy-muted">
            Manage service requests, assign technicians, keep customers updated and close jobs, all
            in one place.
          </p>
        </div>
        <p className="relative mt-12 text-sm text-onnavy-muted">
          Admin access only. Activity is logged.
        </p>
      </section>

      <main className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="on-navy mb-8 inline-flex rounded-2xl bg-navy px-3 py-1 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold">Admin login</h1>
          <p className="mt-2 text-muted">Use your admin email and password.</p>

          {params.get('expired') && !error && (
            <Alert tone="amber" className="mt-6">
              Your session ended. Please sign in again.
            </Alert>
          )}
          {error && <Alert className="mt-6">{error}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
            <Input
              label="Email"
              type="email"
              icon={Mail}
              autoComplete="username"
              error={errors.email?.message}
              {...register('email')}
            />
            <div className="relative">
              <Input
                label="Password"
                type={show ? 'text' : 'password'}
                icon={Lock}
                autoComplete="current-password"
                error={errors.password?.message}
                inputClassName="pr-12"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                aria-pressed={show}
                className="absolute right-0 top-[26px] inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:text-ink"
              >
                {show ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <label className="flex min-h-touch cursor-pointer items-center gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  className="h-5 w-5 rounded border-line accent-primary"
                  {...register('remember')}
                />
                Keep me signed in
                <span className="text-muted-soft">(1 day)</span>
              </label>
              <Link
                to="/admin/forgot-password"
                className="inline-flex min-h-touch items-center text-sm font-medium text-primary-text hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
              Sign in
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
