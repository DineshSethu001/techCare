import mongoose from 'mongoose';
import { MOBILE_REGEX } from '../config/constants.js';

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 40 },
    line: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { _id: true, timestamps: false },
);

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // One customer record per mobile number; requests upsert on it.
    mobile: {
      type: String,
      required: true,
      unique: true,
      match: [MOBILE_REGEX, 'Mobile must be 10 digits'],
    },
    email: { type: String, lowercase: true, trim: true, maxlength: 254 },
    addresses: { type: [addressSchema], default: [] },
  },
  { timestamps: true },
);

customerSchema.index({ email: 1 }, { sparse: true });

export const Customer = mongoose.model('Customer', customerSchema);
