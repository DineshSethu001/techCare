import { useEffect, useRef, useState } from 'react';
import { Ban, CheckCircle2, FileText, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import {
  Badge,
  Button,
  Drawer,
  ErrorState,
  PageSpinner,
  PriorityBadge,
  StatusBadge,
} from '@/components/ui';
import { formatDate, formatDateTime, formatMoney } from '@/utils/format';
import { CANCELLED, groupOf, LOCATION_LABELS } from '@/utils/status';
import Gallery from './request/Gallery';
import ManageForm from './request/ManageForm';
import NoteComposer, { NoteList } from './request/NoteComposer';
import Notifications from './request/Notifications';
import { CancelModal, CompleteModal } from './request/ActionModals';

function Section({ title, children, aside }) {
  return (
    <section className="rounded-card border border-line bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children ?? '—'}</dd>
    </div>
  );
}

const waLink = (mobile) => `https://wa.me/${mobile}`;

export default function RequestPanel({ id, onClose, onChanged }) {
  const { isManager } = useAuth();
  const toast = useToast();
  const {
    data: request,
    error,
    loading,
    reload,
    setData,
  } = useAsync(() => (id ? adminApi.request(id) : Promise.resolve(null)), [id]);
  const { data: technicians } = useAsync(
    () => (id ? adminApi.technicians() : Promise.resolve([])),
    [Boolean(id)],
  );
  const [modal, setModal] = useState(null);
  const polls = useRef(0);

  // Notifications are sent in the background; refresh a few times while any are queued.
  const hasQueued = request?.notifications?.some((n) => n.status === 'queued');
  useEffect(() => {
    if (!hasQueued || polls.current >= 6) return undefined;
    const t = setTimeout(() => {
      polls.current += 1;
      reload();
    }, 2500);
    return () => clearTimeout(t);
  }, [hasQueued, request, reload]);
  useEffect(() => {
    polls.current = 0;
  }, [id]);

  const apply = (updated, message) => {
    setData(updated);
    onChanged?.();
    if (message) toast.success(message);
  };

  const r = request;
  const group = r ? groupOf(r.status) : null;
  const isDone = group === 'completed';
  const isCancelled = r?.status === CANCELLED;

  return (
    <Drawer open={Boolean(id)} onClose={onClose} title={r ? `Request ${r.requestId}` : 'Request'}>
      {loading && !r && <PageSpinner label="Loading request" />}
      {error && <ErrorState error={error} onRetry={reload} title="Could not load this request" />}
      {r && (
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={r.status} />
            <PriorityBadge priority={r.priority} />
            <span className="text-sm text-muted">Created {formatDateTime(r.createdAt)}</span>
          </div>

          <Section title="Customer">
            <dl>
              <InfoRow label="Name">{r.snapshot.name}</InfoRow>
              <InfoRow label="Mobile">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a
                    href={`tel:${r.snapshot.mobile}`}
                    className="inline-flex min-h-touch items-center gap-1 font-medium text-primary-text hover:underline"
                  >
                    <Phone size={14} aria-hidden="true" /> {r.snapshot.mobile}
                  </a>
                  <a
                    href={waLink(r.snapshot.mobile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-touch items-center gap-1 text-primary-text hover:underline"
                  >
                    <MessageCircle size={14} aria-hidden="true" /> WhatsApp
                  </a>
                </span>
              </InfoRow>
              <InfoRow label="Email">
                {r.snapshot.email ? (
                  <a
                    href={`mailto:${r.snapshot.email}`}
                    className="inline-flex items-center gap-1 text-primary-text hover:underline"
                  >
                    <Mail size={14} aria-hidden="true" /> {r.snapshot.email}
                  </a>
                ) : null}
              </InfoRow>
              <InfoRow label="Prefers">{r.contactMethod}</InfoRow>
              <InfoRow label="Location">
                <span className="inline-flex items-start gap-1">
                  <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    {LOCATION_LABELS[r.location?.type]}
                    {r.location?.address && (
                      <span className="block text-muted">{r.location.address}</span>
                    )}
                  </span>
                </span>
              </InfoRow>
              <InfoRow label="Preferred date">
                {r.preferredDate ? formatDate(r.preferredDate) : null}
              </InfoRow>
            </dl>
          </Section>

          <Section title="Problem">
            <dl>
              <InfoRow label="Category">{r.category}</InfoRow>
              <InfoRow label="Service">{r.serviceName}</InfoRow>
              <InfoRow label="Device">
                {[r.deviceType, r.brandModel].filter(Boolean).join(' · ') || null}
              </InfoRow>
            </dl>
            <p className="mt-3 whitespace-pre-line rounded-xl bg-page p-3 text-sm leading-relaxed text-ink">
              {r.problem}
            </p>
            <div className="mt-4">
              <Gallery images={r.images} />
            </div>
          </Section>

          <Section title="Manage">
            <ManageForm
              request={r}
              technicians={technicians ?? []}
              isManager={isManager}
              onSave={async (body) =>
                apply(await adminApi.patchRequest(r._id, body), 'Request updated')
              }
            />
            {isManager && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                {!isDone && !isCancelled && (
                  <Button variant="primary" onClick={() => setModal('complete')}>
                    <CheckCircle2 size={16} aria-hidden="true" /> Mark completed
                  </Button>
                )}
                {!isDone && !isCancelled && (
                  <Button variant="danger-outline" onClick={() => setModal('cancel')}>
                    <Ban size={16} aria-hidden="true" /> Cancel
                  </Button>
                )}
                {isDone && r.invoice && (
                  <Button
                    href={`/api/admin/invoices/${r.invoice._id}/pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                  >
                    <FileText size={16} aria-hidden="true" /> Invoice {r.invoice.invoiceNo}
                  </Button>
                )}
                {isDone && !r.invoice && (
                  <Button to={`/admin/invoices?new=${r._id}`} variant="outline">
                    <FileText size={16} aria-hidden="true" /> Create invoice
                  </Button>
                )}
              </div>
            )}
            {(r.charges?.quoted !== undefined ||
              r.charges?.final !== undefined ||
              r.warranty?.months) && (
              <p className="mt-4 text-xs text-muted">
                Quote {formatMoney(r.charges?.quoted)} · Final {formatMoney(r.charges?.final)}
                {r.warranty?.months
                  ? ` · Warranty ${r.warranty.months} mo until ${formatDate(r.warranty.expiresAt)}`
                  : ''}
              </p>
            )}
          </Section>

          <Section
            title="Update for customer"
            aside={<Badge tone="blue">Visible on tracking page</Badge>}
          >
            <NoteComposer
              label="Message"
              hint="The customer sees this when they track the request."
              buttonLabel="Post update"
              placeholder="e.g. Your replacement screen has arrived. We will fit it tomorrow."
              onSubmit={async (text) =>
                apply(await adminApi.addUpdate(r._id, text), 'Update posted for the customer')
              }
            />
            <div className="mt-4">
              <NoteList notes={r.publicUpdates} empty="No customer updates yet." />
            </div>
          </Section>

          <Section title="Internal remarks" aside={<Badge tone="amber">Staff only</Badge>}>
            <NoteComposer
              label="Remark"
              tone="internal"
              hint="Never shown to the customer."
              buttonLabel="Add remark"
              onSubmit={async (text) =>
                apply(await adminApi.addRemark(r._id, text), 'Remark added')
              }
            />
            <div className="mt-4">
              <NoteList notes={r.internalRemarks} tone="internal" empty="No internal remarks." />
            </div>
          </Section>

          <Section title="Customer notifications">
            <Notifications
              items={r.notifications}
              completed={isDone}
              canRetry={isManager}
              onRetry={async (nid) => {
                await adminApi.retryNotification(nid);
                await reload();
              }}
            />
          </Section>

          <Section title="History">
            <ol className="space-y-3">
              {[...r.statusHistory].reverse().map((h, i) => (
                <li key={`${h.status}-${h.at}-${i}`} className="flex gap-3 text-sm">
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{h.status}</p>
                    <p className="text-xs text-muted">
                      {formatDateTime(h.at)} · {h.by?.name ?? 'Customer (online booking)'}
                    </p>
                    {h.note && <p className="mt-0.5 text-xs text-muted-soft">Note: {h.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <CompleteModal
            open={modal === 'complete'}
            onClose={() => setModal(null)}
            request={r}
            onConfirm={async (body) => {
              polls.current = 0;
              apply(await adminApi.complete(r._id, body), 'Marked completed');
            }}
          />
          <CancelModal
            open={modal === 'cancel'}
            onClose={() => setModal(null)}
            request={r}
            onConfirm={async (reason) =>
              apply(await adminApi.cancel(r._id, reason), 'Request cancelled')
            }
          />
        </div>
      )}
    </Drawer>
  );
}
