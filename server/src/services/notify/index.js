import { Notification } from '../../models/index.js';
import { sendEmail } from './email.js';
import { getWhatsAppProvider, toE164 } from './whatsapp/index.js';
import { requestCompletedMessage, requestCompletedSubject } from './templates.js';

const RANK = { queued: 0, sent: 1, delivered: 2, failed: 1 };

/** Hand one notification to its provider and record the honest outcome. */
export async function dispatch(notification, vars = {}) {
  notification.attempts += 1;
  notification.error = undefined;
  try {
    let result;
    if (notification.channel === 'email') {
      result = await sendEmail({
        to: notification.to,
        subject: notification.subject,
        text: notification.message,
      });
    } else if (notification.channel === 'whatsapp') {
      const provider = getWhatsAppProvider();
      if (!provider) throw new Error('WhatsApp provider is not configured');
      result = {
        ...(await provider.send({ to: notification.to, message: notification.message, vars })),
        provider: provider.name,
      };
    } else {
      throw new Error(`No provider for channel "${notification.channel}"`);
    }
    notification.status = result.status; // always "sent" here; "delivered" only via webhook
    notification.provider = result.provider;
    notification.providerId = result.providerId;
    notification.sentAt = new Date();
  } catch (err) {
    notification.status = 'failed';
    notification.failedAt = new Date();
    notification.error = String(err.message ?? err).slice(0, 1000);
    console.error(
      `Notification ${notification._id} (${notification.channel}) failed:`,
      notification.error,
    );
  }
  await notification.save();
  return notification;
}

/**
 * Queue and send "request completed" messages on every available channel.
 * Email is attempted whenever the customer gave an address (a missing SMTP
 * config is recorded as a failure so staff can see the customer was not told).
 * WhatsApp is attempted only when a provider is enabled.
 */
export async function notifyRequestCompleted(request) {
  const { name, mobile, email } = request.snapshot;
  const message = requestCompletedMessage({ name, requestId: request.requestId });
  const docs = [];

  if (email) {
    docs.push({
      request: request._id,
      channel: 'email',
      provider: 'smtp',
      to: email,
      subject: requestCompletedSubject(request.requestId),
      message,
    });
  }
  const wa = getWhatsAppProvider();
  if (wa && mobile) {
    docs.push({
      request: request._id,
      channel: 'whatsapp',
      provider: wa.name,
      to: toE164(mobile),
      message,
    });
  }
  if (!docs.length) return [];

  const created = await Notification.insertMany(docs);
  // Send in the background; the admin UI reads the stored status.
  const vars = { name, requestId: request.requestId };
  for (const n of created) {
    dispatch(n, vars).catch((err) => console.error('dispatch error:', err));
  }
  return created;
}

export async function retryNotification(notification, request) {
  notification.status = 'queued';
  return dispatch(notification, { name: request.snapshot.name, requestId: request.requestId });
}

/** Apply a provider receipt without ever moving a status backwards. */
export async function applyProviderStatus(provider, { providerId, status, error }) {
  if (!providerId || !status) return null;
  const n = await Notification.findOne({ provider, providerId });
  if (!n) return null;
  if (n.status === 'delivered') return n; // final
  if (status !== 'failed' && RANK[status] <= RANK[n.status]) return n;

  n.status = status;
  if (status === 'delivered') n.deliveredAt = new Date();
  if (status === 'failed') {
    n.failedAt = new Date();
    n.error = error ?? 'Provider reported delivery failure';
  }
  await n.save();
  return n;
}
