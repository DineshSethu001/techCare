import mongoose from 'mongoose';
import { ENQUIRY_STATUSES } from '../config/constants.js';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 20 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'new' },
    // Outcome of the WhatsApp alert sent to the owner when the message arrived.
    whatsappAlert: {
      status: { type: String, enum: ['sent', 'failed', 'off'] },
      error: { type: String, maxlength: 500 },
      at: { type: Date },
    },
  },
  { timestamps: true },
);

enquirySchema.index({ status: 1, createdAt: -1 });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
