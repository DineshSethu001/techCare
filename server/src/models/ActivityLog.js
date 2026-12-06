import mongoose from 'mongoose';

const { Schema } = mongoose;

const activityLogSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: 'Admin' }, // empty for failed logins by unknown emails
    action: { type: String, required: true, maxlength: 80 }, // e.g. "auth.login", "request.status"
    entity: { type: String, maxlength: 40 }, // e.g. "ServiceRequest"
    entityId: { type: String, maxlength: 64 },
    meta: { type: Schema.Types.Mixed },
    ip: { type: String, maxlength: 64 },
  },
  { timestamps: true },
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ admin: 1, createdAt: -1 });
activityLogSchema.index({ entity: 1, entityId: 1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
