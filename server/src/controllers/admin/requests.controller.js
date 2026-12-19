import { CANCELLED, REQUEST_STEPS, STATUS_GROUPS } from '../../config/constants.js';
import { Enquiry, Invoice, Notification, ServiceRequest, Technician } from '../../models/index.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity } from '../../utils/activity.js';
import { escapeRegex } from '../../utils/escapeRegex.js';
import { pageMeta } from '../../utils/pagination.js';
import { isCompleted } from '../../utils/requestView.js';
import { notifyRequestCompleted, retryNotification } from '../../services/notify/index.js';

const MANAGER_ROLES = ['superadmin', 'admin'];
const groupOf = (status) =>
  Object.keys(STATUS_GROUPS).find((g) => STATUS_GROUPS[g].includes(status));

function searchFilter(search) {
  if (!search) return {};
  const rx = new RegExp(escapeRegex(search), 'i');
  return {
    $or: [{ requestId: rx }, { 'snapshot.name': rx }, { 'snapshot.mobile': rx }, { category: rx }],
  };
}

async function groupCounts(match = {}) {
  const rows = await ServiceRequest.aggregate([
    { $match: match },
    { $group: { _id: '$status', n: { $sum: 1 } } },
  ]);
  const counts = { all: 0, new: 0, pending: 0, inProgress: 0, completed: 0, cancelled: 0 };
  for (const { _id, n } of rows) {
    counts.all += n;
    const g = groupOf(_id);
    if (g) counts[g] += n;
  }
  return counts;
}

// ---------- dashboard ----------
export async function stats(req, res) {
  // Enquiries are visible to managers only, like the Enquiries page.
  const seesEnquiries = MANAGER_ROLES.includes(req.admin.role);
  const [counts, recent, newEnquiries, latestEnquiries] = await Promise.all([
    groupCounts(),
    ServiceRequest.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select('requestId snapshot.name category status priority createdAt')
      .lean(),
    seesEnquiries ? Enquiry.countDocuments({ status: 'new' }) : null,
    seesEnquiries
      ? Enquiry.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select('name email phone message status whatsappAlert createdAt')
          .lean()
      : null,
  ]);
  res.json({
    stats: {
      total: counts.all,
      new: counts.new,
      pending: counts.pending,
      inProgress: counts.inProgress,
      completed: counts.completed,
      cancelled: counts.cancelled,
    },
    recent,
    ...(seesEnquiries && { enquiries: { new: newEnquiries, latest: latestEnquiries } }),
  });
}

// ---------- list / detail ----------
export async function listRequests(req, res) {
  const { search, status, page, limit } = req.query;
  const base = searchFilter(search);
  const filter = status === 'all' ? base : { ...base, status: { $in: STATUS_GROUPS[status] } };

  const [items, total, counts] = await Promise.all([
    ServiceRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select(
        'requestId snapshot category serviceName priority status technician createdAt preferredDate',
      )
      .populate('technician', 'name')
      .lean(),
    ServiceRequest.countDocuments(filter),
    groupCounts(base),
  ]);

  res.json({ items, counts, ...pageMeta(total, { page, limit }) });
}

async function loadDetail(id) {
  const request = await ServiceRequest.findById(id)
    .populate('technician', 'name phone isActive')
    .populate('publicUpdates.by', 'name')
    .populate('internalRemarks.by', 'name')
    .populate('statusHistory.by', 'name')
    .lean();
  if (!request) throw AppError.notFound('Request not found');
  const [notifications, invoice] = await Promise.all([
    Notification.find({ request: id }).sort({ createdAt: -1 }).lean(),
    Invoice.findOne({ request: id }).select('invoiceNo total issuedAt').lean(),
  ]);
  return { ...request, notifications, invoice };
}

export async function getRequest(req, res) {
  res.json({ request: await loadDetail(req.params.id) });
}

async function findOr404(id) {
  const r = await ServiceRequest.findById(id);
  if (!r) throw AppError.notFound('Request not found');
  return r;
}

function pushStatus(request, status, adminId, note) {
  request.status = status;
  request.statusHistory.push({ status, by: adminId, at: new Date(), note });
  if (status === 'Request closed') request.closedAt = new Date();
}

async function markCompleted(request, adminId, { finalCharge, warrantyMonths, note } = {}) {
  const now = new Date();
  pushStatus(request, 'Service completed', adminId, note);
  request.completedAt = now;
  if (finalCharge !== undefined) request.charges.final = finalCharge;
  if (warrantyMonths !== undefined) {
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + warrantyMonths);
    request.warranty = {
      months: warrantyMonths,
      expiresAt: warrantyMonths > 0 ? expiresAt : undefined,
    };
  }
}

// ---------- update ----------
export async function patchRequest(req, res) {
  const body = req.body;
  const isManager = MANAGER_ROLES.includes(req.admin.role);
  const restricted = ['priority', 'technician', 'quotedCharge', 'finalCharge'].filter(
    (k) => k in body,
  );
  if (!isManager && restricted.length) {
    throw AppError.forbidden(`Only admins can change: ${restricted.join(', ')}`);
  }

  const request = await findOr404(req.params.id);
  const changes = {};
  let becameCompleted = false;

  if ('technician' in body) {
    if (body.technician) {
      const tech = await Technician.findById(body.technician);
      if (!tech || !tech.isActive) throw AppError.badRequest('Choose an active technician');
    }
    const prev = request.technician ? String(request.technician) : null;
    if (prev !== (body.technician ?? null)) {
      changes.technician = { from: prev, to: body.technician ?? null };
      request.technician = body.technician ?? undefined;
      // Assigning someone to a fresh request moves it along unless a status was given.
      if (body.technician && !body.status && STATUS_GROUPS.new.includes(request.status)) {
        pushStatus(request, 'Technician assigned', req.admin._id);
        changes.status = { to: 'Technician assigned' };
      }
    }
  }
  if (body.priority && body.priority !== request.priority) {
    changes.priority = { from: request.priority, to: body.priority };
    request.priority = body.priority;
  }
  if ('quotedCharge' in body) {
    changes.quotedCharge = { from: request.charges?.quoted ?? null, to: body.quotedCharge };
    request.charges.quoted = body.quotedCharge ?? undefined;
  }
  if ('finalCharge' in body) {
    changes.finalCharge = { from: request.charges?.final ?? null, to: body.finalCharge };
    request.charges.final = body.finalCharge ?? undefined;
  }
  if ('expectedDate' in body) {
    changes.expectedDate = { to: body.expectedDate };
    request.expectedDate = body.expectedDate ?? undefined;
  }
  if (body.status && body.status !== request.status) {
    changes.status = { from: request.status, to: body.status };
    if (body.status === 'Service completed') {
      await markCompleted(request, req.admin._id, { note: body.statusNote });
      becameCompleted = true;
    } else {
      pushStatus(request, body.status, req.admin._id, body.statusNote);
    }
  }

  if (!Object.keys(changes).length) return res.json({ request: await loadDetail(request._id) });

  await request.save();
  await logActivity(req, {
    action: 'request.update',
    entity: 'ServiceRequest',
    entityId: request.requestId,
    meta: changes,
  });
  if (becameCompleted) await notifyRequestCompleted(request);

  res.json({ request: await loadDetail(request._id) });
}

export async function addPublicUpdate(req, res) {
  const request = await findOr404(req.params.id);
  request.publicUpdates.push({ text: req.body.text, by: req.admin._id, at: new Date() });
  await request.save();
  await logActivity(req, {
    action: 'request.public_update',
    entity: 'ServiceRequest',
    entityId: request.requestId,
  });
  res.status(201).json({ request: await loadDetail(request._id) });
}

export async function addInternalRemark(req, res) {
  const request = await findOr404(req.params.id);
  request.internalRemarks.push({ text: req.body.text, by: req.admin._id, at: new Date() });
  await request.save();
  await logActivity(req, {
    action: 'request.internal_remark',
    entity: 'ServiceRequest',
    entityId: request.requestId,
  });
  res.status(201).json({ request: await loadDetail(request._id) });
}

export async function completeRequest(req, res) {
  const request = await findOr404(req.params.id);
  if (isCompleted(request.status)) throw AppError.conflict('This request is already completed');
  if (request.status === CANCELLED)
    throw AppError.conflict('Reopen the request before completing it');

  await markCompleted(request, req.admin._id, req.body);
  await request.save();
  await logActivity(req, {
    action: 'request.complete',
    entity: 'ServiceRequest',
    entityId: request.requestId,
    meta: req.body,
  });
  await notifyRequestCompleted(request);
  res.json({ request: await loadDetail(request._id) });
}

export async function cancelRequest(req, res) {
  const request = await findOr404(req.params.id);
  if (request.status === CANCELLED) throw AppError.conflict('This request is already cancelled');
  if (isCompleted(request.status))
    throw AppError.conflict('A completed request cannot be cancelled');

  pushStatus(request, CANCELLED, req.admin._id, req.body.reason);
  await request.save();
  await logActivity(req, {
    action: 'request.cancel',
    entity: 'ServiceRequest',
    entityId: request.requestId,
    meta: { reason: req.body.reason },
  });
  res.json({ request: await loadDetail(request._id) });
}

export async function retryRequestNotification(req, res) {
  const n = await Notification.findById(req.params.id);
  if (!n) throw AppError.notFound('Notification not found');
  if (n.status !== 'failed') throw AppError.conflict('Only failed notifications can be retried');
  const request = await findOr404(n.request);
  await retryNotification(n, request);
  await logActivity(req, {
    action: 'notification.retry',
    entity: 'Notification',
    entityId: n._id,
    meta: { status: n.status },
  });
  res.json({ notification: n });
}

// ---------- appointments ----------
export async function appointments(_req, res) {
  const items = await ServiceRequest.find({
    preferredDate: { $exists: true, $ne: null },
    status: { $nin: [...STATUS_GROUPS.completed, CANCELLED] },
  })
    .sort({ preferredDate: 1 })
    .limit(200)
    .select(
      'requestId snapshot.name snapshot.mobile category serviceName location preferredDate status priority technician',
    )
    .populate('technician', 'name')
    .lean();
  res.json({ items });
}

export { REQUEST_STEPS };
