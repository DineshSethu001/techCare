import { env } from '../../../config/env.js';
import { twilioProvider } from './twilio.js';
import { metaProvider } from './meta.js';

/**
 * WhatsApp provider interface
 * ---------------------------
 * {
 *   name: string,
 *   isConfigured(): boolean,
 *   send({ to, message, vars }): Promise<{ status: 'sent', providerId: string }>
 *      to      – E.164 number without "+" (e.g. 919876543210)
 *      vars    – template variables { name, requestId } for providers needing approved templates
 *      Resolves only when the provider API accepted the message; throws otherwise.
 *      Never resolves with 'delivered': delivery is only confirmed by webhook.
 * }
 * Delivery receipts arrive via routes/webhooks.routes.js.
 */
const providers = { twilio: twilioProvider, meta: metaProvider };

export function getWhatsAppProvider() {
  if (env.WHATSAPP_PROVIDER === 'none') return null;
  const p = providers[env.WHATSAPP_PROVIDER];
  return p?.isConfigured() ? p : null;
}

export function toE164(mobile) {
  const digits = String(mobile).replace(/\D/g, '');
  return digits.length === 10 ? `${env.DEFAULT_COUNTRY_CODE}${digits}` : digits;
}
