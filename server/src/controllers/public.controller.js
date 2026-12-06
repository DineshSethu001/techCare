import { env } from '../config/env.js';
import { Enquiry, Review } from '../models/index.js';

/** "Priya Sharma" → "Priya S." — testimonials never show full surnames. */
const displayName = (name = '') => {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0].toUpperCase()}.` : first || 'Customer';
};

export async function listApprovedReviews(_req, res) {
  // Sample reviews exist only to fill the layout in development.
  const filter = env.isProd ? { approved: true, isSample: { $ne: true } } : { approved: true };
  const reviews = await Review.find(filter)
    .sort({ createdAt: -1 })
    .limit(12)
    .populate('customer', 'name')
    .populate('request', 'category serviceName')
    .lean();

  res.json({
    reviews: reviews.map((r) => ({
      id: r._id,
      rating: r.rating,
      comment: r.comment ?? '',
      name: displayName(r.customer?.name),
      service: r.request?.serviceName || r.request?.category || null,
      createdAt: r.createdAt,
      sample: Boolean(r.isSample),
    })),
  });
}

export async function createEnquiry(req, res) {
  const { name, email, phone, message } = req.body;
  await Enquiry.create({ name, email, phone, message });
  res.status(201).json({ message: 'Thanks! We will get back to you soon.' });
}
