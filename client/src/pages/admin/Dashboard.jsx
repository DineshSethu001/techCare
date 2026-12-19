import { Ban, CheckCircle2, ClipboardList, Hourglass, Inbox, Mail, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '@/api/admin';
import { useAuth } from '@/context/AuthContext';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AdminPageHeader } from '@/components/admin/AdminLayout';
import { WhatsAppAlertBadge, WhatsAppReplyLink } from '@/components/admin/EnquiryWhatsApp';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  PriorityBadge,
  StatCard,
  StatusBadge,
  Table,
} from '@/components/ui';
import { formatDate, formatDateTime } from '@/utils/format';

const CARDS = [
  { key: 'total', label: 'Total', icon: ClipboardList, tone: 'navy', status: 'all' },
  { key: 'new', label: 'New', icon: Inbox, tone: 'blue', status: 'new' },
  { key: 'pending', label: 'Pending', icon: Hourglass, tone: 'amber', status: 'pending' },
  { key: 'inProgress', label: 'In progress', icon: Wrench, tone: 'indigo', status: 'inProgress' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, tone: 'green', status: 'completed' },
  { key: 'cancelled', label: 'Cancelled', icon: Ban, tone: 'red', status: 'cancelled' },
];

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { admin } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(() => adminApi.stats(), []);

  return (
    <>
      <AdminPageHeader
        title={`Hello, ${admin.name.split(' ')[0]}`}
        description="Here’s where every service request stands."
        actions={<Button to="/admin/requests">View all requests</Button>}
      />

      {error ? (
        <Card>
          <ErrorState error={error} onRetry={reload} title="Could not load dashboard" />
        </Card>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
            {CARDS.map((c) => (
              <li key={c.key}>
                <StatCard
                  label={c.label}
                  value={data?.stats[c.key] ?? 0}
                  icon={c.icon}
                  tone={c.tone}
                  loading={loading}
                  to={`/admin/requests?status=${c.status}`}
                />
              </li>
            ))}
          </ul>

          <Card className="mt-6" padded={false}>
            <div className="px-5 pt-5 sm:px-6">
              <CardHeader title="Latest requests" description="The six most recent bookings." />
            </div>
            <Table
              caption="Latest requests"
              loading={loading}
              rows={data?.recent ?? []}
              onRowClick={(r) => navigate(`/admin/requests?id=${r._id}`)}
              empty={
                <EmptyState
                  compact
                  title="No requests yet"
                  description="New bookings from the website will appear here."
                />
              }
              columns={[
                {
                  key: 'requestId',
                  header: 'ID',
                  render: (r) => (
                    <button
                      type="button"
                      className="inline-flex min-h-touch items-center font-display font-semibold text-primary-text hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/requests?id=${r._id}`);
                      }}
                    >
                      {r.requestId}
                    </button>
                  ),
                },
                { key: 'date', header: 'Date', render: (r) => formatDate(r.createdAt) },
                { key: 'name', header: 'Customer', render: (r) => r.snapshot?.name },
                { key: 'category', header: 'Category', className: 'text-muted' },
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
              ]}
              renderMobile={(r) => (
                <button
                  type="button"
                  onClick={() => navigate(`/admin/requests?id=${r._id}`)}
                  className="flex w-full items-start justify-between gap-3 px-5 py-4 text-left hover:bg-primary-light/30"
                >
                  <span className="min-w-0">
                    <span className="block font-display font-semibold text-primary-text">
                      {r.requestId}
                    </span>
                    <span className="block truncate text-sm text-ink">{r.snapshot?.name}</span>
                    <span className="block text-xs text-muted">
                      {r.category} · {formatDate(r.createdAt)}
                    </span>
                  </span>
                  <StatusBadge status={r.status} />
                </button>
              )}
            />
          </Card>

          {data?.enquiries && <LatestEnquiries enquiries={data.enquiries} />}
        </>
      )}
    </>
  );
}

function LatestEnquiries({ enquiries }) {
  const { new: newCount, latest } = enquiries;
  return (
    <Card className="mt-6" padded={false}>
      <div className="px-5 pt-5 sm:px-6">
        <CardHeader
          title={
            <span className="inline-flex items-center gap-2">
              Latest enquiries
              {newCount > 0 && <Badge tone="blue">{newCount} new</Badge>}
            </span>
          }
          description="Messages sent from the Contact page."
          action={
            <Button to="/admin/enquiries" variant="outline" size="sm">
              View all
            </Button>
          }
        />
      </div>
      {latest.length === 0 ? (
        <EmptyState
          compact
          icon={Mail}
          title="No messages yet"
          description="Messages from the Contact page will appear here."
        />
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {latest.map((e) => (
            <li key={e._id} className="px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">
                  {e.name}
                  {e.status === 'new' && (
                    <Badge tone="blue" className="ml-2 align-middle">
                      New
                    </Badge>
                  )}
                </p>
                <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <WhatsAppAlertBadge alert={e.whatsappAlert} />
                  {formatDateTime(e.createdAt)}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm text-ink">{e.message}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 text-sm">
                {e.phone && (
                  <a
                    href={`tel:${e.phone}`}
                    className="inline-flex min-h-touch items-center text-primary-text hover:underline"
                  >
                    {e.phone}
                  </a>
                )}
                {e.email && (
                  <a
                    href={`mailto:${e.email}`}
                    className="inline-flex min-h-touch items-center text-primary-text hover:underline"
                  >
                    {e.email}
                  </a>
                )}
                {e.phone && <WhatsAppReplyLink phone={e.phone} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
