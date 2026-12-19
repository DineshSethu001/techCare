import { Router } from 'express';
import * as requests from '../controllers/request.controller.js';
import * as pub from '../controllers/public.controller.js';
import { submitLimiter, trackLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { requestImages } from '../services/upload/multer.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createRequestSchema,
  reviewCreateSchema,
  trackSchema,
} from '../validators/request.validators.js';
import { enquiryCreateSchema } from '../validators/admin.validators.js';

const router = Router();

router.post(
  '/requests',
  submitLimiter,
  requestImages,
  validate({ body: createRequestSchema }),
  asyncHandler(requests.createRequest),
);
router.post(
  '/requests/track',
  trackLimiter,
  validate({ body: trackSchema }),
  asyncHandler(requests.trackRequest),
);

router.get('/reviews', asyncHandler(pub.listApprovedReviews));
router.get('/reviews/google', asyncHandler(pub.listGoogleReviews));
router.post(
  '/reviews',
  trackLimiter,
  validate({ body: reviewCreateSchema }),
  asyncHandler(requests.createReview),
);

router.post(
  '/enquiries',
  submitLimiter,
  validate({ body: enquiryCreateSchema }),
  asyncHandler(pub.createEnquiry),
);

export default router;
