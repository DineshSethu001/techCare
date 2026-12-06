import crypto from 'node:crypto';
import { env } from '../../../config/env.js';

const statusMap = { sent: 'sent', delivered: 'delivered', read: 'delivered', failed: 'failed' };

export const metaProvider = {
  name: 'meta',

  isConfigured: () => Boolean(env.META_WA_TOKEN && env.META_WA_PHONE_NUMBER_ID),

  async send({ to, message, vars }) {
    // Outside the 24h customer-service window Meta only allows approved templates.
    const payload = env.META_WA_TEMPLATE_NAME
      ? {
          messaging_product: 'whatsapp',
          to,
          type: 'template',
          template: {
            name: env.META_WA_TEMPLATE_NAME,
            language: { code: env.META_WA_TEMPLATE_LANG },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: vars.name },
                  { type: 'text', text: vars.requestId },
                ],
              },
            ],
          },
        }
      : { messaging_product: 'whatsapp', to, type: 'text', text: { body: message } };

    const res = await fetch(
      `https://graph.facebook.com/${env.META_WA_API_VERSION}/${env.META_WA_PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.META_WA_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Meta ${res.status}: ${data.error?.message ?? 'request failed'}`);
    const id = data.messages?.[0]?.id;
    if (!id) throw new Error('Meta API returned no message id');
    return { status: 'sent', providerId: id };
  },

  verifySignature(req) {
    const header = req.get('X-Hub-Signature-256');
    if (!header || !env.META_WA_APP_SECRET || !req.rawBody) return false;
    const expected = `sha256=${crypto.createHmac('sha256', env.META_WA_APP_SECRET).update(req.rawBody).digest('hex')}`;
    const a = Buffer.from(expected);
    const b = Buffer.from(header);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  },

  /** Flatten a webhook payload into [{ providerId, status, error }]. */
  parseStatuses(body) {
    const out = [];
    for (const entry of body?.entry ?? []) {
      for (const change of entry.changes ?? []) {
        for (const s of change.value?.statuses ?? []) {
          out.push({
            providerId: s.id,
            status: statusMap[s.status],
            error: s.errors?.[0] ? `${s.errors[0].code}: ${s.errors[0].title}` : undefined,
          });
        }
      }
    }
    return out;
  },
};
