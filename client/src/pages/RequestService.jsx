import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  Mail,
  MessageCircle,
  MessageSquare,
  Monitor,
  Phone,
  Store,
  X,
} from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, ChoiceGroup, Input, Textarea } from '@/components/ui';
import ImageUploader from '@/components/request/ImageUploader';
import RequestSuccess from '@/components/request/RequestSuccess';
import { categories, categoryBySlug } from '@/data/categories';
import { serviceBySlug } from '@/data/services';
import { site } from '@/data/site';
import { publicApi } from '@/api/public';
import { applyServerErrors, getErrorMessage } from '@/utils/errors';
import { toDateInput } from '@/utils/format';

const LOCATIONS = [
  { value: 'home_office', label: 'Home / office', icon: Building2 },
  { value: 'shop_visit', label: 'Shop visit', icon: Store },
  { value: 'remote', label: 'Remote', icon: Monitor },
];
const CONTACTS = [
  { value: 'Phone', label: 'Phone', icon: Phone },
  { value: 'WhatsApp', label: 'WhatsApp', icon: MessageCircle },
  { value: 'SMS', label: 'SMS', icon: MessageSquare },
  { value: 'Email', label: 'Email', icon: Mail },
];

const schema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name').max(80),
    mobile: z
      .string()
      .trim()
      .regex(/^\d{10}$/, 'Enter a 10-digit mobile number'),
    email: z.union([z.string().trim().email('Enter a valid email'), z.literal('')]),
    category: z.string({ invalid_type_error: 'Choose a category' }).min(1, 'Choose a category'),
    serviceName: z.string().optional(),
    deviceType: z.string().trim().max(80),
    brandModel: z.string().trim().max(120),
    problem: z.string().trim().min(10, 'Describe the problem in at least 10 characters').max(2000),
    locationType: z.enum(['home_office', 'shop_visit', 'remote']),
    preferredDate: z
      .string()
      .refine((v) => !v || v >= toDateInput(), 'Choose today or a future date'),
    address: z.string().trim().max(500),
    contactMethod: z.enum(['Phone', 'WhatsApp', 'SMS', 'Email']),
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.locationType === 'home_office' && !v.address) {
      ctx.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'Enter the address for the visit',
      });
    }
    if (v.contactMethod === 'Email' && !v.email) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Add your email to be contacted by email',
      });
    }
  });

function Section({ step, title, description, children }) {
  return (
    <fieldset className="card p-5 sm:p-7">
      <legend className="sr-only">{title}</legend>
      <div className="mb-6 flex items-start gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white"
          aria-hidden="true"
        >
          {step}
        </span>
        <div>
          <h2 className="text-lg font-semibold" aria-hidden="true">
            {title}
          </h2>
          {description && <p className="text-sm text-muted">{description}</p>}
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </fieldset>
  );
}

export default function RequestService() {
  useDocumentTitle('Request a service');
  const [params] = useSearchParams();
  const preset = useMemo(() => {
    const svc = serviceBySlug(params.get('service'));
    const cat = svc ? svc.category : categoryBySlug(params.get('category'))?.id;
    return { serviceName: svc?.name ?? '', category: cat ?? '' };
  }, [params]);

  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(null);

  const defaults = {
    name: '',
    mobile: '',
    email: '',
    category: preset.category,
    serviceName: preset.serviceName,
    deviceType: '',
    brandModel: '',
    problem: '',
    locationType: 'home_office',
    preferredDate: '',
    address: '',
    contactMethod: 'Phone',
    website: '',
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: defaults, shouldFocusError: true });

  const locationType = watch('locationType');
  const serviceName = watch('serviceName');

  const onSubmit = async (values) => {
    setServerError('');
    const fd = new FormData();
    for (const [k, v] of Object.entries(values)) {
      if (v !== '' && v !== undefined && k !== 'website') fd.append(k, v);
    }
    if (values.locationType !== 'home_office' && !values.address) fd.delete('address');
    files.forEach((f) => fd.append('images', f));

    try {
      setProgress(files.length ? 0 : null);
      const res = await publicApi.createRequest(fd, (e) => {
        if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
      });
      setDone({ requestId: res.requestId, mobile: values.mobile });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (!applyServerErrors(err, setError, { locationType: 'locationType' })) {
        setServerError(getErrorMessage(err, 'We could not submit your request. Please try again.'));
      }
    } finally {
      setProgress(null);
    }
  };

  const startOver = () => {
    reset({ ...defaults, category: '', serviceName: '' });
    setFiles([]);
    setDone(null);
  };

  return (
    <>
      <PageHeader
        eyebrow="Request a service"
        title="Tell us what needs fixing"
        description="It takes about two minutes. You’ll get a request ID straight away and a quote before any work starts."
      />
      <div className="container-page py-10 sm:py-14">
        {done ? (
          <RequestSuccess requestId={done.requestId} mobile={done.mobile} onReset={startOver} />
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mx-auto max-w-3xl space-y-6"
            aria-describedby="required-note"
          >
            <p id="required-note" className="text-sm text-muted">
              Fields marked <span className="text-danger">*</span> are required.
            </p>

            <Section
              step={1}
              title="Your details"
              description="So we can reach you about this request."
            >
              <Input
                label="Full name"
                required
                autoComplete="name"
                error={errors.name?.message}
                {...register('name')}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Mobile number"
                  required
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  hint="10 digits, no country code"
                  error={errors.mobile?.message}
                  {...register('mobile', { setValueAs: (v) => v.replace(/\D/g, '') })}
                />
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  hint="Optional"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>
            </Section>

            <Section
              step={2}
              title="What needs attention"
              description="The more detail, the better we can prepare."
            >
              <ChoiceGroup
                legend="Category"
                required
                variant="card"
                options={categories.map((c) => ({ value: c.id, label: c.name, icon: c.icon }))}
                error={errors.category?.message}
                {...register('category', {
                  onChange: () => serviceName && setValue('serviceName', ''),
                })}
              />
              {serviceName && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-primary-light px-4 py-2 text-sm">
                  <span className="text-muted">Selected service:</span>
                  <span className="font-semibold text-ink">{serviceName}</span>
                  <button
                    type="button"
                    onClick={() => setValue('serviceName', '')}
                    className="ml-auto inline-flex min-h-touch items-center gap-1 rounded-lg px-2 font-medium text-primary-text hover:underline"
                    aria-label={`Remove selected service ${serviceName}`}
                  >
                    <X size={16} aria-hidden="true" /> Remove
                  </button>
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Device type"
                  placeholder="e.g. Laptop, router, IP camera"
                  error={errors.deviceType?.message}
                  {...register('deviceType')}
                />
                <Input
                  label="Brand and model"
                  placeholder="e.g. Dell Inspiron 15"
                  error={errors.brandModel?.message}
                  {...register('brandModel')}
                />
              </div>
              <Textarea
                label="Describe the problem"
                required
                rows={5}
                placeholder="What happens, since when, any error messages…"
                error={errors.problem?.message}
                {...register('problem')}
              />
              <ImageUploader files={files} onChange={setFiles} disabled={isSubmitting} />
            </Section>

            <Section
              step={3}
              title="Where and when"
              description="Choose how you’d like the service done."
            >
              <ChoiceGroup
                legend="Service location"
                required
                options={LOCATIONS}
                error={errors.locationType?.message}
                {...register('locationType')}
              />
              {locationType === 'shop_visit' && (
                <Alert tone="blue">Bring your device to our shop: {site.shopAddress}</Alert>
              )}
              {locationType === 'remote' && (
                <Alert tone="blue">
                  We’ll contact you to set up a secure remote session. Keep the device connected to
                  the internet.
                </Alert>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Preferred date"
                  type="date"
                  min={toDateInput()}
                  hint="Optional"
                  error={errors.preferredDate?.message}
                  {...register('preferredDate')}
                />
              </div>
              {locationType === 'home_office' && (
                <Textarea
                  label="Address"
                  required
                  rows={3}
                  autoComplete="street-address"
                  error={errors.address?.message}
                  {...register('address')}
                />
              )}
              <ChoiceGroup
                legend="Preferred contact"
                options={CONTACTS}
                error={errors.contactMethod?.message}
                {...register('contactMethod')}
              />
            </Section>

            <div className="hidden" aria-hidden="true">
              <label htmlFor="req-website">Website</label>
              <input id="req-website" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            <Alert tone="blue">Inspection charge: {site.inspectionCharge}.</Alert>

            {serverError && <Alert>{serverError}</Alert>}

            <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-soft">
                By submitting you agree to be contacted about this request.{' '}
                <Link to="/faq" className="font-medium text-primary-text hover:underline">
                  Questions?
                </Link>
              </p>
              <Button type="submit" size="lg" loading={isSubmitting} className="sm:min-w-[200px]">
                {isSubmitting && progress !== null && progress < 100
                  ? `Uploading ${progress}%`
                  : isSubmitting
                    ? 'Submitting…'
                    : 'Submit request'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}
