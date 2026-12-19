import { env } from '../config/env.js';
import { Enquiry, Review } from '../models/index.js';
import { getGoogleReviews, googleReviewsEnabled } from '../services/googleReviews.js';
import {
  enquiryAlertText,
  ownerWhatsAppEnabled,
  sendOwnerWhatsApp,
} from '../services/notify/ownerWhatsApp.js';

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

export async function listGoogleReviews(_req, res) {
  if (!googleReviewsEnabled()) return res.json({ enabled: false });
  const data = await getGoogleReviews();
  res.set('Cache-Control', 'public, max-age=900');
  res.json({ enabled: true, ...data });
}

export async function createEnquiry(req, res) {
  const { name, email, phone, message } = req.body;
  const enquiry = await Enquiry.create({ name, email, phone, message });
  // Send the WhatsApp alert before responding: on serverless hosts (Vercel) work
  // left running after the response can be stopped before it finishes.
  await alertOwner(enquiry).catch((err) => console.error('enquiry alert error:', err));
  res.status(201).json({ message: 'Thanks! We will get back to you soon.' });
}

async function alertOwner(enquiry) {
  let alert;
  if (!ownerWhatsAppEnabled()) {
    alert = { status: 'off', at: new Date() };
  } else {
    try {
      await sendOwnerWhatsApp(enquiryAlertText(enquiry));
      alert = { status: 'sent', at: new Date() };
    } catch (err) {
      console.error(`Enquiry ${enquiry._id} WhatsApp alert failed:`, err.message);
      alert = { status: 'failed', error: String(err.message).slice(0, 500), at: new Date() };
    }
  }
  await Enquiry.updateOne({ _id: enquiry._id }, { whatsappAlert: alert });
}
