import mongoose from 'mongoose';
import {
  CONTACT_METHODS,
  LOCATION_TYPES,
  PRIORITIES,
  REQUEST_ID_REGEX,
  REQUEST_STATUSES,
  SERVICE_CATEGORIES,
} from '../config/constants.js';

const { Schema } = mongoose;

const noteSchema = new Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    by: { type: Schema.Types.ObjectId, ref: 'Admin' },
    at: { type: Date, default: Date.now },
  },
  { _id: true },
);

const statusHistorySchema = new Schema(
  {
    status: { type: String, enum: REQUEST_STATUSES, required: true },
    by: { type: Schema.Types.ObjectId, ref: 'Admin' }, // empty = customer / system
    at: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false },
);

const imageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const serviceRequestSchema = new Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
      match: [REQUEST_ID_REGEX, 'Invalid request ID format'],
    },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    // Contact details as submitted, so later customer edits never rewrite history.
    snapshot: {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      mobile: { type: String, required: true },
      email: { type: String, lowercase: true, trim: true, maxlength: 254 },
    },
    category: { type: String, enum: SERVICE_CATEGORIES, required: true },
    serviceName: { type: String, trim: true, maxlength: 120 },
    deviceType: { type: String, trim: true, maxlength: 80 },
    brandModel: { type: String, trim: true, maxlength: 120 },
    problem: { type: String, required: true, trim: true, maxlength: 2000 },
    images: {
      type: [imageSchema],
      default: [],
      validate: [(v) => v.length <= 5, 'At most 5 images'],
    },
    location: {
      type: { type: String, enum: LOCATION_TYPES, default: 'home_office' },
      address: { type: String, trim: true, maxlength: 500 },
    },
    preferredDate: { type: Date },
    contactMethod: { type: String, enum: CONTACT_METHODS, default: 'Phone' },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: REQUEST_STATUSES, default: 'Submitted', required: true },
    technician: { type: Schema.Types.ObjectId, ref: 'Technician' },
    charges: {
      quoted: { type: Number, min: 0 },
      final: { type: Number, min: 0 },
    },
    expectedDate: { type: Date },
    publicUpdates: { type: [noteSchema], default: [] },
    internalRemarks: { type: [noteSchema], default: [] },
    statusHistory: { type: [statusHistorySchema], default: [] },
    warranty: {
      months: { type: Number, min: 0, max: 60 },
      expiresAt: { type: Date },
    },
    completedAt: { type: Date },
    closedAt: { type: Date },
  },
  { timestamps: true },
);

// Spec'd indexes: requestId (unique, above), status, customer mobile, createdAt.
serviceRequestSchema.index({ status: 1, createdAt: -1 });
serviceRequestSchema.index({ 'snapshot.mobile': 1 });
serviceRequestSchema.index({ createdAt: -1 });
serviceRequestSchema.index({ technician: 1, status: 1 });

serviceRequestSchema.pre('save', function recordInitialStatus(next) {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: this.status, at: new Date() });
  }
  next();
});

export const ServiceRequest = mongoose.model('ServiceRequest', serviceRequestSchema);
