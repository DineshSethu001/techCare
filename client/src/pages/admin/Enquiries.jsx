import { useState } from 'react';
import { Mail, Phone, Trash2 } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import { WhatsAppAlertBadge, WhatsAppReplyLink } from '@/components/admin/EnquiryWhatsApp';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Modal,
  PageSpinner,
  Pagination,
  Select,
  Tabs,
} from '@/components/ui';
import { formatDateTime } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

const TONE = { new: 'blue', replied: 'green', closed: 'grey' };
const LABEL = { new: 'New', replied: 'Replied', closed: 'Closed' };

export default function Enquiries() {
  useDocumentTitle('Enquiries');
  const toast = useToast();
  const [status, setStatus] = useState('new');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, error, loading, reload, setData } = useAsync(
    () => adminApi.enquiries({ status, page, limit: 20 }),
    [status, page],
  );

  const changeStatus = async (e, value) => {
    try {
      const updated = await adminApi.updateEnquiry(e._id, value);
      setData((d) => ({ ...d, items: d.items.map((x) => (x._id === e._id ? updated : x)) }));
      toast.success(`Marked as ${LABEL[value].toLowerCase()}`);
    } catch (err) {
      toast.error('Could not update', getErrorMessage(err));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await adminApi.deleteEnquiry(deleting._id);
      toast.success('Enquiry deleted');
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error('Could not delete', getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AdminPageHeader title="Enquiries" description="Messages sent from the Contact page." />
      <Tabs
        className="mb-4"
        label="Filter enquiries"
        value={status}
        onChange={(k) => {
          setStatus(k);
          setPage(1);
        }}
        tabs={[
          { key: 'new', label: 'New', count: data?.unread },
          { key: 'replied', label: 'Replied' },
          { key: 'closed', label: 'Closed' },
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
            icon={Mail}
            title="Inbox is clear"
            description="New messages from the Contact page will appear here."
          />
        </Card>
      )}
      {data?.items.length > 0 && (
        <Card padded={false}>
          <ul className="divide-y divide-line">
            {data.items.map((e) => (
              <li key={e._id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {e.name}{' '}
                      <Badge tone={TONE[e.status]} className="ml-1 align-middle">
                        {LABEL[e.status]}
                      </Badge>
                    </p>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      {formatDateTime(e.createdAt)}
                      <WhatsAppAlertBadge alert={e.whatsappAlert} />
                    </p>
                  </div>
                  <div className="flex items-end gap-2">
                    <Select
                      aria-label={`Status for enquiry from ${e.name}`}
                      value={e.status}
                      onChange={(ev) => changeStatus(e, ev.target.value)}
                      options={Object.entries(LABEL).map(([value, label]) => ({ value, label }))}
                      className="w-36"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleting(e)}
                      aria-label={`Delete enquiry from ${e.name}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-[15px] text-ink">{e.message}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {e.email && (
                    <a
                      href={`mailto:${e.email}`}
                      className="inline-flex min-h-touch items-center gap-1.5 text-primary-text hover:underline"
                    >
                      <Mail size={14} aria-hidden="true" /> {e.email}
                    </a>
                  )}
                  {e.phone && (
                    <a
                      href={`tel:${e.phone}`}
                      className="inline-flex min-h-touch items-center gap-1.5 text-primary-text hover:underline"
                    >
                      <Phone size={14} aria-hidden="true" /> {e.phone}
                    </a>
                  )}
                  {e.phone && <WhatsAppReplyLink phone={e.phone} />}
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            onChange={setPage}
            label="enquiries"
          />
        </Card>
      )}
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this enquiry?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)} disabled={busy}>
              Keep
            </Button>
            <Button variant="danger" onClick={remove} loading={busy}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          The message from {deleting?.name} will be permanently deleted.
        </p>
      </Modal>
    </>
  );
}
