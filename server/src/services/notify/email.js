import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';

export const emailEnabled = Boolean(env.SMTP_HOST);

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

const escapeHtml = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

/**
 * SMTP gives no delivery receipt: a 250 reply only means the server accepted
 * the message. So success here is reported as "sent", never "delivered".
 */
export async function sendEmail({ to, subject, text }) {
  if (!emailEnabled) throw new Error('Email is not configured (SMTP_HOST is empty)');
  const info = await getTransporter().sendMail({
    from: env.MAIL_FROM,
    to,
    subject,
    text,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0B1426">${escapeHtml(text).replace(/\n/g, '<br>')}</div>`,
  });
  if (!info.accepted?.length) {
    throw new Error(`Mail server rejected the recipient: ${info.rejected?.join(', ') || to}`);
  }
  return { status: 'sent', providerId: info.messageId, provider: 'smtp' };
}
