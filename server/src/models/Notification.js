import mongoose from 'mongoose';
import { NOTIFICATION_CHANNELS, NOTIFICATION_STATUSES } from '../config/constants.js';

const { Schema } = mongoose;

/**
 * Status semantics (never overstate):
 *  queued    – created, not yet handed to a provider
 *  sent      – provider accepted the message (SMTP 250 / API 2xx); NOT proof of delivery
 *  delivered – provider confirmed delivery (webhook / status callback)
 *  failed    – provider rejected it or reported a delivery failure
 */
const notificationSchema = new Schema(
  {
    request: { type: Schema.Types.ObjectId, ref: 'ServiceRequest', required: true, index: true },
    event: { type: String, default: 'request_completed', maxlength: 60 },
    channel: { type: String, enum: NOTIFICATION_CHANNELS, required: true },
    provider: { type: String, maxlength: 30 }, // smtp | twilio | meta
    to: { type: String, required: true, maxlength: 254 },
    subject: { type: String, maxlength: 200 },
    message: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: NOTIFICATION_STATUSES, default: 'queued', index: true },
    providerId: { type: String, maxlength: 200 },
    error: { type: String, maxlength: 1000 },
    attempts: { type: Number, default: 0, min: 0 },
    sentAt: { type: Date },
    deliveredAt: { type: Date },
    failedAt: { type: Date },
  },
  { timestamps: true },
);

notificationSchema.index({ provider: 1, providerId: 1 }, { sparse: true });

export const Notification = mongoose.model('Notification', notificationSchema);
