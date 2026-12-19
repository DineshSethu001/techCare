import { env } from '../../config/env.js';

/**
 * WhatsApp alerts to the business owner's own number via CallMeBot
 * (https://www.callmebot.com/blog/free-api-whatsapp-messages/).
 * Separate from the customer WhatsApp providers: CallMeBot can only message
 * the number that registered the API key, which is all an owner alert needs.
 */

const MAX_TEXT = 1500;

export const ownerWhatsAppEnabled = () =>
  Boolean(env.OWNER_WHATSAPP_NUMBER && env.CALLMEBOT_API_KEY);

/** Resolves when CallMeBot accepted the message; throws otherwise. */
export async function sendOwnerWhatsApp(text) {
  const phone = env.OWNER_WHATSAPP_NUMBER.replace(/\D/g, '');
  const url = new URL('https://api.callmebot.com/whatsapp.php');
  url.searchParams.set('phone', `+${phone}`);
  url.searchParams.set('text', text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 1)}…` : text);
  url.searchParams.set('apikey', env.CALLMEBOT_API_KEY);

  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const body = await res.text().catch(() => '');
  // CallMeBot answers 200 with an HTML page even for some errors, so read the text too.
  const plain = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!res.ok || /error|invalid|not (allowed|registered|activated)/i.test(plain)) {
    throw new Error(`CallMeBot ${res.status}: ${plain.slice(0, 200) || 'request failed'}`);
  }
}

export function enquiryAlertText({ name, phone, email, message }) {
  return [
    '📩 New enquiry – SKR Systems website',
    `Name: ${name}`,
    phone && `Phone: ${phone}`,
    email && `Email: ${email}`,
    '',
    message,
  ]
    .filter((line) => line !== undefined && line !== false)
    .join('\n');
}
