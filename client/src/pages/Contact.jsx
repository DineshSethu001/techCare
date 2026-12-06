import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader from '@/components/layout/PageHeader';
import ContactCard from '@/components/home/ContactCard';
import { Alert, Button, Input, Textarea } from '@/components/ui';
import { publicApi } from '@/api/public';
import { applyServerErrors, getErrorMessage } from '@/utils/errors';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name').max(80),
    email: z.union([z.string().trim().email('Enter a valid email'), z.literal('')]),
    phone: z.union([
      z
        .string()
        .trim()
        .regex(/^\d{10}$/, 'Enter a 10-digit number'),
      z.literal(''),
    ]),
    message: z.string().trim().min(10, 'Write at least 10 characters').max(2000),
    website: z.string().max(0).optional(),
  })
  .refine((v) => v.email || v.phone, {
    path: ['email'],
    message: 'Give an email or phone number so we can reply',
  });

export default function Contact() {
  useDocumentTitle('Contact us');
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', message: '', website: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await publicApi.createEnquiry(values);
      setSent(true);
      reset();
    } catch (err) {
      if (!applyServerErrors(err, setError)) setServerError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="Ask a question, request a site visit for a larger job, or tell us about your business IT needs."
      />
      <section className="container-page grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="card p-6 sm:p-8">
          {sent ? (
            <div className="py-8 text-center" role="status">
              <CheckCircle2 size={48} className="mx-auto text-success" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-bold">Message sent</h2>
              <p className="mt-2 text-muted">
                Thanks for reaching out. We will reply as soon as we can.
              </p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <h2 className="text-xl font-semibold">Send us a message</h2>
              {serverError && <Alert>{serverError}</Alert>}
              <Input
                label="Your name"
                required
                autoComplete="name"
                error={errors.name?.message}
                {...register('name')}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Input
                  label="Phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>
              <p className="-mt-2 text-xs text-muted-soft">Give at least one: email or phone.</p>
              <Textarea
                label="Message"
                required
                rows={5}
                error={errors.message?.message}
                {...register('message')}
              />
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('website')}
                />
              </div>
              <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                <Send size={18} aria-hidden="true" /> Send message
              </Button>
            </form>
          )}
        </div>
        <ContactCard className="lg:sticky lg:top-24" />
      </section>
    </>
  );
}
