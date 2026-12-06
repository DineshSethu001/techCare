import { ActivityLog } from '../models/index.js';

/**
 * Record an admin action. Never throws: an audit-log write failure must not
 * break the user's request, but it is reported to the server log.
 */
export async function logActivity(req, { action, entity, entityId, meta, admin } = {}) {
  try {
    await ActivityLog.create({
      admin: admin ?? req.admin?._id,
      action,
      entity,
      entityId: entityId ? String(entityId) : undefined,
      meta,
      ip: req.ip,
    });
  } catch (err) {
    console.error('ActivityLog write failed:', err.message);
  }
}
