import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import RequestPanel from '@/components/admin/RequestPanel';
import {
  Card,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  PriorityBadge,
  StatusBadge,
  Table,
  Tabs,
} from '@/components/ui';
import { STATUS_GROUPS } from '@/utils/status';
import { formatDate } from '@/utils/format';

export default function Requests() {
  useDocumentTitle('Requests');
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? 'all';
  const page = Number(params.get('page') ?? 1);
  const openId = params.get('id');
  const [search, setSearch] = useState(params.get('search') ?? '');
  const debounced = useDebounce(search.trim());

  const update = (patch) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (
        v === null ||
        v === undefined ||
        v === '' ||
        (k === 'status' && v === 'all') ||
        (k === 'page' && v === 1)
      )
        next.delete(k);
      else next.set(k, String(v));
    }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (debounced !== (params.get('search') ?? '')) update({ search: debounced, page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const query = { status, page, search: params.get('search') || undefined, limit: 20 };
  const { data, error, loading, reload } = useAsync(
    () => adminApi.requests(query),
    [status, page, query.search],
  );

  const open = (row) => update({ id: row._id });
  const tabs = STATUS_GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    count: data?.counts?.[g.key],
  }));

  return (
    <>
      <AdminPageHeader
        title="Requests"
        description="Search, filter and manage every service request."
      />

      <Card padded={false}>
        <div className="space-y-4 border-b border-line p-4 sm:p-5">
          <Input
            icon={Search}
            type="search"
            aria-label="Search requests"
            placeholder="Search by ID, name, mobile or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xl"
          />
          <Tabs
            tabs={tabs}
            value={status}
            onChange={(k) => update({ status: k, page: 1 })}
            label="Filter by status"
          />
        </div>

        {error ? (
          <ErrorState error={error} onRetry={reload} title="Could not load requests" />
        ) : (
          <>
            <Table
              caption="Service requests"
              loading={loading}
              rows={data?.items ?? []}
              onRowClick={open}
              empty={
                <EmptyState
                  icon={SearchX}
                  title={query.search ? 'No requests match your search' : 'No requests here yet'}
                  description={
                    query.search
                      ? 'Try a different ID, name or mobile number.'
                      : 'Requests in this status will appear here.'
                  }
                />
              }
              columns={[
                {
                  key: 'requestId',
                  header: 'ID',
                  render: (r) => (
                    <button
                      type="button"
                      className="inline-flex min-h-touch items-center whitespace-nowrap font-display font-semibold text-primary-text hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        open(r);
                      }}
                    >
                      {r.requestId}
                    </button>
                  ),
                },
                {
                  key: 'date',
                  header: 'Date',
                  className: 'whitespace-nowrap text-muted',
                  render: (r) => formatDate(r.createdAt),
                },
                {
                  key: 'customer',
                  header: 'Customer',
                  render: (r) => <span className="font-medium">{r.snapshot.name}</span>,
                },
                {
                  key: 'mobile',
                  header: 'Mobile',
                  className: 'whitespace-nowrap tabular-nums',
                  render: (r) => r.snapshot.mobile,
                },
                {
                  key: 'category',
                  header: 'Category',
                  className: 'text-muted',
                  render: (r) => r.category,
                },
                {
                  key: 'priority',
                  header: 'Priority',
                  render: (r) => <PriorityBadge priority={r.priority} />,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => <StatusBadge status={r.status} />,
                },
                {
                  key: 'technician',
                  header: 'Technician',
                  render: (r) =>
                    r.technician?.name ?? <span className="text-muted-soft">Unassigned</span>,
                },
              ]}
              renderMobile={(r) => (
                <button
                  type="button"
                  onClick={() => open(r)}
                  className="w-full px-4 py-4 text-left hover:bg-primary-light/30"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-display font-semibold text-primary-text">
                      {r.requestId}
                    </span>
                    <StatusBadge status={r.status} />
                  </span>
                  <span className="mt-1 block font-medium text-ink">
                    {r.snapshot.name} · <span className="tabular-nums">{r.snapshot.mobile}</span>
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    {r.category} · {formatDate(r.createdAt)} <PriorityBadge priority={r.priority} />
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    Technician: {r.technician?.name ?? 'Unassigned'}
                  </span>
                </button>
              )}
            />
            {data && (
              <Pagination
                page={data.page}
                pages={data.pages}
                total={data.total}
                onChange={(p) => update({ page: p })}
                label="requests"
              />
            )}
          </>
        )}
      </Card>

      <RequestPanel id={openId} onClose={() => update({ id: null })} onChanged={reload} />
    </>
  );
}
