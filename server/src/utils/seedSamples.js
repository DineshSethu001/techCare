/**
 * Development sample data: completed requests with approved reviews, so the
 * testimonials section has something to show while you build.
 *
 *   npm run seed:samples             → add sample reviews (skips if they exist)
 *   npm run seed:samples -- --remove → delete every sample review, request and customer
 *
 * Samples are flagged `isSample`, labelled "Sample review" on the site, and never
 * served when NODE_ENV=production. Refuses to run in production.
 * Sample customers use mobile numbers starting 00000, which real customers can't have.
 */
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Customer, Review, ServiceRequest } from '../models/index.js';
import { generateRequestId } from './requestId.js';

const SAMPLES = [
  {
    name: 'Priya Sharma',
    category: 'CCTV & Security',
    serviceName: 'CCTV Camera Installation',
    rating: 5,
    comment:
      'Four cameras installed neatly at our shop and set up on my phone. They explained the quote before starting.',
  },
  {
    name: 'Rahul Verma',
    category: 'Computer & Hardware',
    serviceName: 'Desktop and Laptop Repair',
    rating: 5,
    comment:
      'Laptop would not charge. They found a faulty charging port, sent the price first and fixed it in two days.',
  },
  {
    name: 'Anitha Krishnan',
    category: 'Networking',
    serviceName: 'Wi-Fi Installation and Configuration',
    rating: 4,
    comment:
      'Wi-Fi now reaches every room in the house. Visit was a little later than planned but they kept me updated.',
  },
  {
    name: 'Mohammed Irfan',
    category: 'IT Support & Maintenance',
    serviceName: 'Virus and Malware Removal',
    rating: 5,
    comment:
      'Pop-ups gone and the PC is fast again. Being able to track the request online was really useful.',
  },
  {
    name: 'Sneha Patil',
    category: 'Computer & Hardware',
    serviceName: 'Custom PC Assembly',
    rating: 5,
    comment:
      'Built a PC for video editing within my budget. Clean cable work and they tested everything before handover.',
  },
  {
    name: 'Karthik Rao',
    category: 'Networking',
    serviceName: 'Office Network Setup',
    rating: 4,
    comment:
      'Set up cabling and shared printers for our small office. Professional work and a clear invoice.',
  },
];

const SAMPLE_MOBILE = (i) => `00000${String(i + 1).padStart(5, '0')}`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000);

async function remove() {
  const reviews = await Review.find({ isSample: true }).select('request customer').lean();
  const requestIds = reviews.map((r) => r.request);
  const r1 = await Review.deleteMany({ isSample: true });
  const r2 = await ServiceRequest.deleteMany({ _id: { $in: requestIds } });
  const r3 = await Customer.deleteMany({ mobile: /^00000/ });
  console.info(
    `Removed ${r1.deletedCount} sample reviews, ${r2.deletedCount} requests, ${r3.deletedCount} customers.`,
  );
}

async function add() {
  const existing = await Review.countDocuments({ isSample: true });
  if (existing) {
    console.info(`${existing} sample reviews already exist. Use --remove first to recreate them.`);
    return;
  }

  for (const [i, s] of SAMPLES.entries()) {
    const created = daysAgo(40 - i * 6);
    const completed = daysAgo(37 - i * 6);
    const customer = await Customer.create({ name: s.name, mobile: SAMPLE_MOBILE(i) });
    const request = await ServiceRequest.create({
      requestId: generateRequestId(created),
      customer: customer._id,
      snapshot: { name: s.name, mobile: customer.mobile },
      category: s.category,
      serviceName: s.serviceName,
      problem: '[Sample data] Created by npm run seed:samples for development.',
      location: { type: 'home_office', address: '[Sample address]' },
      status: 'Request closed',
      statusHistory: [
        { status: 'Submitted', at: created },
        { status: 'Service completed', at: completed },
        { status: 'Request closed', at: completed },
      ],
      completedAt: completed,
      closedAt: completed,
      createdAt: created,
    });
    await Review.create({
      request: request._id,
      customer: customer._id,
      rating: s.rating,
      comment: s.comment,
      approved: true,
      isSample: true,
      createdAt: completed,
    });
  }
  console.info(
    `Added ${SAMPLES.length} sample reviews (shown on the home page with a "Sample review" label).`,
  );
}

async function run() {
  if (env.isProd) throw new Error('Refusing to create sample reviews in production');
  await connectDB();
  if (process.argv.includes('--remove')) await remove();
  else await add();
}

run()
  .catch((err) => {
    console.error('Sample seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB().catch(() => {}));
