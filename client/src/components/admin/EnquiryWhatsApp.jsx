import { MessageCircle } from 'lucide-react';
import Badge from '@/components/ui/Badge';

const COUNTRY_CODE = '91';

/** wa.me link that opens a WhatsApp chat with the customer. */
function whatsAppChatUrl(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits.length === 10 ? COUNTRY_CODE + digits : digits}`;
}

export function WhatsAppReplyLink({ phone, className = '' }) {
  const href = whatsAppChatUrl(phone);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-touch items-center gap-1.5 text-[#128C7E] hover:underline ${className}`}
    >
      <MessageCircle size={14} aria-hidden="true" /> Reply on WhatsApp
      <span className="sr-only">(opens WhatsApp in a new tab)</span>
    </a>
  );
}

/** Whether the owner's WhatsApp alert for this enquiry went out. */
export function WhatsAppAlertBadge({ alert }) {
  if (alert?.status === 'sent') return <Badge tone="green">WhatsApp alert sent</Badge>;
  if (alert?.status === 'failed') {
    return (
      <span title={alert.error}>
        <Badge tone="red">WhatsApp alert failed</Badge>
      </span>
    );
  }
  return null;
}
