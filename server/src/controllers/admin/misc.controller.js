import { ActivityLog, Enquiry, Review } from '../../models/index.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity } from '../../utils/activity.js';
import { escapeRegex } from '../../utils/escapeRegex.js';
import { pageMeta } from '../../utils/pagination.js';

// ---------- reviews ----------
export async function listReviews(req, res) {
  const { page, limit, approved } = req.query;
  const filter = approved === 'all' ? {} : { approved: approved === 'true' };
  const [items, total, pending] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('customer', 'name mobile')
      .populate('request', 'requestId category serviceName')
      .lean(),
    Review.countDocuments(filter),
    Review.countDocuments({ approved: false }),
  ]);
  res.json({ items, pending, ...pageMeta(total, { page, limit }) });
}

export async function moderateReview(req, res) {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { approved: req.body.approved },
    { new: true },
  );
  if (!review) throw AppError.notFound('Review not found');
  await logActivity(req, {
    action: req.body.approved ? 'review.approve' : 'review.unapprove',
    entity: 'Review',
    entityId: review._id,
  });
  res.json({ review });
}

export async function deleteReview(req, res) {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw AppError.notFound('Review not found');
  await logActivity(req, {
    action: 'review.delete',
    entity: 'Review',
    entityId: review._id,
    meta: { rating: review.rating },
  });
  res.status(204).end();
}

// ---------- enquiries ----------
export async function listEnquiries(req, res) {
  const { page, limit, status } = req.query;
  const filter = status === 'all' ? {} : { status };
  const [items, total, unread] = await Promise.all([
    Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Enquiry.countDocuments(filter),
    Enquiry.countDocuments({ status: 'new' }),
  ]);
  res.json({ items, unread, ...pageMeta(total, { page, limit }) });
}

export async function updateEnquiry(req, res) {
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true },
  );
  if (!enquiry) throw AppError.notFound('Enquiry not found');
  await logActivity(req, {
    action: 'enquiry.status',
    entity: 'Enquiry',
    entityId: enquiry._id,
    meta: { status: enquiry.status },
  });
  res.json({ enquiry });
}

export async function deleteEnquiry(req, res) {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw AppError.notFound('Enquiry not found');
  await logActivity(req, { action: 'enquiry.delete', entity: 'Enquiry', entityId: enquiry._id });
  res.status(204).end();
}

// ---------- activity ----------
export async function listActivity(req, res) {
  const { page, limit, action, entity } = req.query;
  const filter = {};
  if (action) filter.action = new RegExp(`^${escapeRegex(action)}`);
  if (entity) filter.entity = entity;
  const [items, total, actions] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('admin', 'name email role')
      .lean(),
    ActivityLog.countDocuments(filter),
    ActivityLog.distinct('action'),
  ]);
  res.json({ items, actions: actions.sort(), ...pageMeta(total, { page, limit }) });
}
