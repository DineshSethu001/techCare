import { useState } from 'react';
import { Activity } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import { Badge, Card, EmptyState, ErrorState, Pagination, Select, Table } from '@/components/ui';
import { formatDateTime } from '@/utils/format';

const tone = (action) =>
  action.includes('failed') ||
  action.includes('blocked') ||
  action.includes('delete') ||
  action.includes('cancel')
    ? 'red'
    : action.startsWith('auth')
      ? 'grey'
      : action.includes('complete') || action.includes('approve')
        ? 'green'
        : 'blue';

function Meta({ meta }) {
  if (!meta || !Object.keys(meta).length) return <span className="text-muted-soft">—</span>;
  return (
    <details className="max-w-xs">
      <summary className="cursor-pointer text-primary-text">Details</summary>
      <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-page p-2 text-xs">
        {JSON.stringify(meta, null, 2)}
      </pre>
    </details>
  );
}

export default function ActivityLog() {
  useDocumentTitle('Activity log');
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const { data, error, loading, reload } = useAsync(
    () => adminApi.activity({ page, limit: 30, action: action || undefined }),
    [page, action],
  );

  return (
    <>
      <AdminPageHeader
        title="Activity log"
        description="Every sign-in and staff action, newest first."
      />
      <Card padded={false}>
        <div className="border-b border-line p-4 sm:p-5">
          <Select
            label="Action"
            className="max-w-xs"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All actions' },
              ...(data?.actions ?? []).map((a) => ({ value: a, label: a })),
            ]}
          />
        </div>
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : (
          <>
            <Table
              caption="Activity log"
              loading={loading}
              rows={data?.items ?? []}
              empty={<EmptyState icon={Activity} title="No activity yet" />}
              columns={[
                {
                  key: 'time',
                  header: 'Time',
                  className: 'whitespace-nowrap text-muted',
                  render: (a) => formatDateTime(a.createdAt),
                },
                {
                  key: 'admin',
                  header: 'Staff',
                  render: (a) =>
                    a.admin?.name ?? (
                      <span className="text-muted-soft">{a.meta?.email ?? 'Unknown'}</span>
                    ),
                },
                {
                  key: 'action',
                  header: 'Action',
                  render: (a) => <Badge tone={tone(a.action)}>{a.action}</Badge>,
                },
                {
                  key: 'entity',
                  header: 'Target',
                  className: 'text-muted',
                  render: (a) => [a.entity, a.entityId].filter(Boolean).join(' · ') || '—',
                },
                {
                  key: 'ip',
                  header: 'IP',
                  className: 'whitespace-nowrap text-xs text-muted tabular-nums',
                  render: (a) => a.ip ?? '—',
                },
                { key: 'meta', header: 'Details', render: (a) => <Meta meta={a.meta} /> },
              ]}
              renderMobile={(a) => (
                <div className="space-y-1 px-4 py-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={tone(a.action)}>{a.action}</Badge>
                    <span className="text-xs text-muted">{formatDateTime(a.createdAt)}</span>
                  </div>
                  <p className="text-ink">{a.admin?.name ?? a.meta?.email ?? 'Unknown'}</p>
                  <p className="text-xs text-muted">
                    {[a.entity, a.entityId, a.ip].filter(Boolean).join(' · ')}
                  </p>
                  <Meta meta={a.meta} />
                </div>
              )}
            />
            {data && (
              <Pagination
                page={data.page}
                pages={data.pages}
                total={data.total}
                onChange={setPage}
                label="entries"
              />
            )}
          </>
        )}
      </Card>
    </>
  );
}
