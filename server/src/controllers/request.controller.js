import { Customer, Review, ServiceRequest } from '../models/index.js';
import { STATUS_GROUPS } from '../config/constants.js';
import { AppError } from '../utils/AppError.js';
import { generateRequestId } from '../utils/requestId.js';
import { toPublicView } from '../utils/requestView.js';
import { assertRealImages } from '../services/upload/multer.js';
import { deleteImages, uploadImages } from '../services/upload/storage.js';

async function upsertCustomer({ name, mobile, email, address }) {
  const customer = await Customer.findOneAndUpdate(
    { mobile },
    { $set: { name, ...(email ? { email } : {}) } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  );
  if (address && !customer.addresses.some((a) => a.line.toLowerCase() === address.toLowerCase())) {
    customer.addresses.push({ line: address });
    if (customer.addresses.length > 10) customer.addresses.shift();
    await customer.save();
  }
  return customer;
}

export async function createRequest(req, res) {
  const b = req.body;
  const files = req.files ?? [];
  assertRealImages(files);

  const customer = await upsertCustomer(b);
  const images = await uploadImages(files);

  try {
    let request;
    for (let attempt = 0; attempt < 5 && !request; attempt += 1) {
      try {
        request = await ServiceRequest.create({
          requestId: generateRequestId(),
          customer: customer._id,
          snapshot: { name: b.name, mobile: b.mobile, email: b.email },
          category: b.category,
          serviceName: b.serviceName,
          deviceType: b.deviceType,
          brandModel: b.brandModel,
          problem: b.problem,
          images,
          location: { type: b.locationType, address: b.address },
          preferredDate: b.preferredDate,
          contactMethod: b.contactMethod,
        });
      } catch (err) {
        if (err?.code === 11000 && err.keyPattern?.requestId) continue; // ID collision: retry
        throw err;
      }
    }
    if (!request)
      throw new AppError('Could not create the request. Please try again.', 503, 'ID_EXHAUSTED');

    res.status(201).json({
      requestId: request.requestId,
      status: request.status,
      createdAt: request.createdAt,
    });
  } catch (err) {
    await deleteImages(images);
    throw err;
  }
}

const NO_MATCH = 'We could not find a request with that ID and contact. Check both and try again.';

/** Load a request only if the contact matches its mobile or email. Same error either way. */
export async function findOwnedRequest(requestId, contact) {
  const request = await ServiceRequest.findOne({ requestId }).populate('technician', 'name');
  const matches =
    request &&
    (request.snapshot.mobile === contact ||
      (request.snapshot.email && request.snapshot.email === contact));
  if (!matches) throw new AppError(NO_MATCH, 404, 'NO_MATCH');
  return request;
}

export async function trackRequest(req, res) {
  const request = await findOwnedRequest(req.body.requestId, req.body.contact);
  const hasReview = Boolean(await Review.exists({ request: request._id }));
  res.json({ request: toPublicView(request, { hasReview }) });
}

export async function createReview(req, res) {
  const { requestId, contact, rating, comment } = req.body;
  const request = await findOwnedRequest(requestId, contact);
  if (!STATUS_GROUPS.completed.includes(request.status)) {
    throw new AppError('You can review a request once it is completed', 409, 'NOT_COMPLETED');
  }
  if (await Review.exists({ request: request._id })) {
    throw AppError.conflict('You have already reviewed this request. Thank you!');
  }
  await Review.create({ request: request._id, customer: request.customer, rating, comment });
  res.status(201).json({ message: 'Thank you! Your review will appear once it is approved.' });
}
