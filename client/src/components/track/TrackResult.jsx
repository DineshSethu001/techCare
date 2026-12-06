import { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  ReceiptText,
  MessageSquareText,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import {
  Alert,
  Card,
  CardHeader,
  EmptyState,
  ProgressBar,
  StatusBadge,
  Timeline,
} from '@/components/ui';
import { formatDate, formatDateTime, formatMoney } from '@/utils/format';
import { LOCATION_LABELS } from '@/utils/status';
import ReviewForm from './ReviewForm';
import GoogleReviewButton from '@/components/ui/GoogleReviewButton';
import { hasGoogleReviews } from '@/data/site';

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary-text"
        aria-hidden="true"
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs uppercase tracking-wide text-muted-soft">{label}</dt>
        <dd className="font-medium text-ink">{value}</dd>
      </div>
    </div>
  );
}

export default function TrackResult({ request: r, contact }) {
  const headingRef = useRef(null);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    headingRef.current?.focus();
  }, [r.requestId]);

  const stepNo = r.stepIndex + 1;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden" padded={false}>
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold tracking-wide text-primary-text">
                {r.requestId}
              </p>
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-bold focus:outline-none"
              >
                {r.title}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {[r.device, LOCATION_LABELS[r.locationType], `Booked ${formatDate(r.createdAt)}`]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <StatusBadge status={r.status} className="text-sm" />
          </div>
          <ProgressBar
            current={r.stepIndex}
            total={r.totalSteps}
            cancelled={r.cancelled}
            className="mt-6"
          />
          <p className="mt-2 text-sm text-muted">
            {r.cancelled
              ? `Cancelled ${r.cancelledAt ? formatDateTime(r.cancelledAt) : ''}`
              : `Step ${stepNo} of ${r.totalSteps} · ${r.status}`}
          </p>
          {r.cancelled && (
            <Alert tone="red" className="mt-4" title="This request was cancelled">
              If you think this is a mistake or need help, please contact us.
            </Alert>
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHeader title="Progress" as="h3" />
          <Timeline items={r.timeline} cancelled={r.cancelled} />
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Details" as="h3" />
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail
                icon={UserRound}
                label="Technician"
                value={r.technician?.name ?? 'Not assigned yet'}
              />
              <Detail
                icon={ReceiptText}
                label={r.finalCharge !== null ? 'Final charge' : 'Quote'}
                value={
                  r.finalCharge !== null
                    ? formatMoney(r.finalCharge)
                    : r.quote !== null
                      ? formatMoney(r.quote)
                      : 'After inspection'
                }
              />
              <Detail
                icon={CalendarClock}
                label={r.completedAt ? 'Completed' : 'Expected by'}
                value={
                  r.completedAt
                    ? formatDate(r.completedAt)
                    : r.expectedDate
                      ? formatDate(r.expectedDate)
                      : 'To be confirmed'
                }
              />
              <Detail
                icon={ShieldCheck}
                label="Warranty"
                value={
                  r.warranty
                    ? `${r.warranty.months} months · until ${formatDate(r.warranty.expiresAt)}`
                    : 'Shown after completion'
                }
              />
            </dl>
            {r.preferredDate && !r.completedAt && (
              <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
                Your preferred date: {formatDate(r.preferredDate)}
              </p>
            )}
          </Card>

          <Card>
            <CardHeader title="Updates from our team" as="h3" />
            {r.updates.length ? (
              <ul className="space-y-4">
                {r.updates.map((u, i) => (
                  <li key={i} className="border-l-2 border-primary pl-4">
                    <p className="whitespace-pre-line text-[15px] text-ink">{u.text}</p>
                    <p className="mt-1 text-xs text-muted-soft">{formatDateTime(u.at)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                compact
                icon={MessageSquareText}
                title="No updates yet"
                description="Messages from your technician will appear here."
              />
            )}
          </Card>

          {(r.canReview || r.reviewed || reviewMsg) && (
            <Card>
              <CardHeader title="Rate this service" as="h3" />
              {reviewMsg || r.reviewed ? (
                <Alert tone="green">
                  {reviewMsg || 'Thanks, you have already reviewed this request.'}
                </Alert>
              ) : (
                <ReviewForm requestId={r.requestId} contact={contact} onDone={setReviewMsg} />
              )}
              {hasGoogleReviews && (
                <div className="mt-5 border-t border-line pt-5">
                  <p className="text-sm text-muted">
                    You can also share your experience on Google.
                  </p>
                  <GoogleReviewButton size="sm" className="mt-3" label="Write a Google review" />
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
