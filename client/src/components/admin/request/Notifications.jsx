import { useState } from 'react';
import { Mail, MessageCircle, RotateCw } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { NOTIFICATION_LABELS } from '@/utils/status';
import { formatDateTime } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

const ICON = { email: Mail, whatsapp: MessageCircle };

export default function Notifications({ items, canRetry, onRetry, completed }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  if (!items?.length) {
    return (
      <p className="text-sm text-muted">
        {completed
          ? 'No notification was sent: the customer gave no email and WhatsApp is not enabled. Contact them directly.'
          : 'The customer is notified when the request is marked completed.'}
      </p>
    );
  }

  const retry = async (id) => {
    setBusy(id);
    setError('');
    try {
      await onRetry(id);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <ul className="space-y-3">
      {items.map((n) => {
        const meta = NOTIFICATION_LABELS[n.status];
        const Icon = ICON[n.channel] ?? Mail;
        const when = n.deliveredAt ?? n.sentAt ?? n.failedAt ?? n.createdAt;
        return (
          <li key={n._id} className="rounded-xl border border-line bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
                <Icon size={16} className="shrink-0 text-muted" aria-hidden="true" />
                <span className="capitalize">{n.channel}</span>
                <span className="truncate text-muted">to {n.to}</span>
              </p>
              <Badge tone={meta.tone} dot>
                {meta.label}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted">
              {meta.hint} · {formatDateTime(when)} · attempt {n.attempts}
            </p>
            {n.error && <p className="mt-1 break-words text-xs text-danger">{n.error}</p>}
            {n.status === 'failed' && canRetry && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                loading={busy === n._id}
                onClick={() => retry(n._id)}
              >
                <RotateCw size={14} aria-hidden="true" /> Retry
              </Button>
            )}
          </li>
        );
      })}
      {error && <p className="text-sm text-danger">{error}</p>}
    </ul>
  );
}
