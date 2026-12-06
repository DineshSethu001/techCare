import { useState } from 'react';
import { Check, EyeOff, Star, Trash2 } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import { Stars } from '@/components/home/Testimonials';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Modal,
  PageSpinner,
  Pagination,
  Tabs,
} from '@/components/ui';
import { formatDate } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

export default function Reviews() {
  useDocumentTitle('Reviews');
  const toast = useToast();
  const [filter, setFilter] = useState('false');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { data, error, loading, reload } = useAsync(
    () => adminApi.reviews({ approved: filter, page, limit: 12 }),
    [filter, page],
  );

  const act = async (id, fn, msg) => {
    setBusy(id);
    try {
      await fn();
      toast.success(msg);
      reload();
    } catch (err) {
      toast.error('Action failed', getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Reviews"
        description="Approve customer reviews before they appear on the website."
      />
      <Tabs
        className="mb-4"
        label="Filter reviews"
        value={filter}
        onChange={(k) => {
          setFilter(k);
          setPage(1);
        }}
        tabs={[
          { key: 'false', label: 'Pending', count: data?.pending },
          { key: 'true', label: 'Approved' },
          { key: 'all', label: 'All' },
        ]}
      />
      {loading && !data && <PageSpinner />}
      {error && (
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      )}
      {data && !data.items.length && (
        <Card>
          <EmptyState
            icon={Star}
            title={filter === 'false' ? 'No reviews waiting' : 'No reviews here'}
            description="Customers can review a request from the tracking page once it is completed."
          />
        </Card>
      )}
      {data?.items.length > 0 && (
        <>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.items.map((r) => (
              <li key={r._id} className="card flex flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <Stars rating={r.rating} />
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {r.isSample && <Badge tone="grey">Sample</Badge>}
                    <Badge tone={r.approved ? 'green' : 'amber'} dot>
                      {r.approved ? 'Approved' : 'Pending'}
                    </Badge>
                  </span>
                </div>
                <p className="mt-3 flex-1 whitespace-pre-line text-[15px] text-ink">
                  {r.comment || <span className="text-muted">No comment</span>}
                </p>
                <p className="mt-4 text-sm text-muted">
                  <span className="font-medium text-ink">{r.customer?.name ?? 'Customer'}</span> ·{' '}
                  {r.request?.requestId} · {formatDate(r.createdAt)}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  {r.approved ? (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busy === r._id}
                      onClick={() =>
                        act(r._id, () => adminApi.moderateReview(r._id, false), 'Review hidden')
                      }
                    >
                      <EyeOff size={14} aria-hidden="true" /> Hide
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      loading={busy === r._id}
                      onClick={() =>
                        act(r._id, () => adminApi.moderateReview(r._id, true), 'Review approved')
                      }
                    >
                      <Check size={14} aria-hidden="true" /> Approve
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="danger-outline"
                    onClick={() => setDeleting(r)}
                    aria-label="Delete review"
                  >
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Card padded={false} className="mt-4">
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              onChange={setPage}
              label="reviews"
            />
          </Card>
        </>
      )}
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this review?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Keep
            </Button>
            <Button
              variant="danger"
              loading={busy === deleting?._id}
              onClick={() =>
                act(deleting._id, () => adminApi.deleteReview(deleting._id), 'Review deleted').then(
                  () => setDeleting(null),
                )
              }
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          This can’t be undone. The customer will not be able to submit another review for this
          request.
        </p>
      </Modal>
    </>
  );
}
