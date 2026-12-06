import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Hash, Search, UserRound } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import PageHeader from '@/components/layout/PageHeader';
import { Alert, Button, Input } from '@/components/ui';
import TrackResult from '@/components/track/TrackResult';
import { publicApi } from '@/api/public';
import { getErrorMessage } from '@/utils/errors';

const schema = z.object({
  requestId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TC-\d{6}-[A-Z0-9]{4}$/, 'Request IDs look like TC-250612-A7KD'),
  contact: z
    .string()
    .trim()
    .refine(
      (v) => /^\d{10}$/.test(v.replace(/[\s-]/g, '')) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'Enter the 10-digit mobile or the email you used',
    ),
});

export default function TrackRequest() {
  useDocumentTitle('Track request');
  const { state } = useLocation();
  const [params] = useSearchParams();
  const [result, setResult] = useState(null);
  const [lookupError, setLookupError] = useState(null);
  const usedContact = useRef('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      requestId: state?.requestId ?? params.get('id') ?? '',
      contact: state?.contact ?? '',
    },
  });

  const onSubmit = async ({ requestId, contact }) => {
    setLookupError(null);
    try {
      const r = await publicApi.track(requestId, contact);
      usedContact.current = contact;
      setResult(r);
    } catch (err) {
      setResult(null);
      setLookupError({
        title:
          err.response?.status === 404 ? 'No matching request' : 'Could not check this request',
        message: getErrorMessage(err),
      });
    }
  };

  const submit = handleSubmit(onSubmit);
  const autoRan = useRef(false);
  useEffect(() => {
    if (state?.autoSubmit && !autoRan.current) {
      autoRan.current = true;
      submit();
    }
  }, [state, submit]);

  return (
    <>
      <PageHeader
        eyebrow="Track request"
        title="Where is my request?"
        description="Enter your request ID and the mobile number or email you booked with. Both must match."
      />
      <div className="container-page py-10 sm:py-14">
        <form
          onSubmit={submit}
          noValidate
          className="card mx-auto max-w-3xl p-5 sm:p-7"
          aria-label="Track a request"
        >
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-start">
            <Input
              label="Request ID"
              required
              icon={Hash}
              placeholder="TC-250612-A7KD"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              error={errors.requestId?.message}
              inputClassName="uppercase placeholder:normal-case"
              {...register('requestId')}
            />
            <Input
              label="Mobile or email"
              required
              icon={UserRound}
              autoComplete="tel-national"
              placeholder="10-digit mobile or email"
              error={errors.contact?.message}
              {...register('contact')}
            />
            <Button type="submit" size="md" loading={isSubmitting} className="md:mt-[26px]">
              <Search size={18} aria-hidden="true" /> Track
            </Button>
          </div>
          {lookupError && (
            <Alert className="mt-4" title={lookupError.title}>
              {lookupError.message}
            </Alert>
          )}
        </form>

        <div className="mx-auto mt-8 max-w-5xl" aria-live="polite">
          {result && <TrackResult request={result} contact={usedContact.current} />}
        </div>
      </div>
    </>
  );
}
