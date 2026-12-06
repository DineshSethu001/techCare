import { useSearchParams } from 'react-router-dom';
import { CalendarDays, MapPin } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import RequestPanel from '@/components/admin/RequestPanel';
import {
  Card,
  EmptyState,
  ErrorState,
  PageSpinner,
  PriorityBadge,
  StatusBadge,
} from '@/components/ui';
import { formatDate, toDateInput } from '@/utils/format';
import { LOCATION_LABELS } from '@/utils/status';

function bucket(dateStr) {
  const d = toDateInput(dateStr);
  const today = toDateInput();
  const tomorrow = toDateInput(new Date(Date.now() + 86400000));
  if (d < today) return 'Overdue';
  if (d === today) return 'Today';
  if (d === tomorrow) return 'Tomorrow';
  return formatDate(dateStr);
}

export default function Appointments() {
  useDocumentTitle('Appointments');
  const [params, setParams] = useSearchParams();
  const { data, error, loading, reload } = useAsync(() => adminApi.appointments(), []);

  const groups = [];
  for (const item of data ?? []) {
    const key = bucket(item.preferredDate);
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push((g = { key, items: [] }));
    g.items.push(item);
  }

  return (
    <>
      <AdminPageHeader
        title="Appointments"
        description="Open requests with a preferred date, soonest first."
      />
      {loading && !data && <PageSpinner />}
      {error && (
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      )}
      {data && !data.length && (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title="No upcoming appointments"
            description="Open requests with a preferred date will show here."
          />
        </Card>
      )}
      <div className="space-y-6">
        {groups.map((g) => (
          <section key={g.key} aria-labelledby={`appt-${g.key}`}>
            <h2
              id={`appt-${g.key}`}
              className={`mb-3 text-lg font-semibold ${g.key === 'Overdue' ? 'text-danger' : ''}`}
            >
              {g.key} <span className="text-sm font-normal text-muted">({g.items.length})</span>
            </h2>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {g.items.map((a) => (
                <li key={a._id}>
                  <button
                    type="button"
                    onClick={() => setParams({ id: a._id })}
                    className="card card-hover block h-full w-full p-4 text-left"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-display font-semibold text-primary-text">
                        {a.requestId}
                      </span>
                      <StatusBadge status={a.status} />
                    </span>
                    <span className="mt-1 block font-medium text-ink">{a.snapshot.name}</span>
                    <span className="block text-sm text-muted">{a.serviceName || a.category}</span>
                    <span className="mt-2 flex items-start gap-1.5 text-sm text-muted">
                      <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span className="min-w-0">
                        {LOCATION_LABELS[a.location?.type]}
                        {a.location?.address && (
                          <span className="block truncate">{a.location.address}</span>
                        )}
                      </span>
                    </span>
                    <span className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                      {formatDate(a.preferredDate)} · {a.technician?.name ?? 'Unassigned'}{' '}
                      <PriorityBadge priority={a.priority} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <RequestPanel id={params.get('id')} onClose={() => setParams({})} onChanged={reload} />
    </>
  );
}
