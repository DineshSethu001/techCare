import crypto from 'node:crypto';
import { env } from '../../../config/env.js';

const statusMap = {
  accepted: 'sent',
  queued: 'sent',
  sending: 'sent',
  sent: 'sent',
  delivered: 'delivered',
  read: 'delivered',
  failed: 'failed',
  undelivered: 'failed',
};

export const twilioProvider = {
  name: 'twilio',

  isConfigured: () =>
    Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_WHATSAPP_FROM),

  async send({ to, message, vars }) {
    const body = new URLSearchParams({
      From: env.TWILIO_WHATSAPP_FROM,
      To: `whatsapp:+${to}`,
      StatusCallback: `${env.SERVER_PUBLIC_URL}/api/webhooks/twilio/status`,
    });
    // Business-initiated WhatsApp messages need an approved template outside the 24h window.
    if (env.TWILIO_CONTENT_SID) {
      body.set('ContentSid', env.TWILIO_CONTENT_SID);
      body.set('ContentVariables', JSON.stringify({ 1: vars.name, 2: vars.requestId }));
    } else {
      body.set('Body', message);
    }

    const auth = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString(
      'base64',
    );
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
        signal: AbortSignal.timeout(15000),
      },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Twilio ${res.status}: ${data.message ?? 'request failed'}`);
    if (statusMap[data.status] === 'failed')
      throw new Error(`Twilio: ${data.error_message ?? data.status}`);
    return { status: 'sent', providerId: data.sid };
  },

  /** https://www.twilio.com/docs/usage/security#validating-requests */
  verifySignature(req) {
    const signature = req.get('X-Twilio-Signature');
    if (!signature || !env.TWILIO_AUTH_TOKEN) return false;
    const url = `${env.SERVER_PUBLIC_URL}${req.originalUrl}`;
    const params = req.body ?? {};
    const data = Object.keys(params)
      .sort()
      .reduce((acc, k) => acc + k + params[k], url);
    const expected = crypto.createHmac('sha1', env.TWILIO_AUTH_TOKEN).update(data).digest('base64');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  },

  parseStatus(body) {
    return {
      providerId: body.MessageSid,
      status: statusMap[body.MessageStatus],
      error: body.ErrorCode ? `Twilio error ${body.ErrorCode}` : undefined,
    };
  },
};
