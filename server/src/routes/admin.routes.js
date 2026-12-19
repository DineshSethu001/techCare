import { Router } from 'express';
import * as reqs from '../controllers/admin/requests.controller.js';
import * as techs from '../controllers/admin/technicians.controller.js';
import * as invoices from '../controllers/admin/invoices.controller.js';
import * as misc from '../controllers/admin/misc.controller.js';
import * as users from '../controllers/admin/users.controller.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler as h } from '../utils/asyncHandler.js';
import { idParams } from '../validators/common.js';
import {
  cancelSchema,
  completeSchema,
  listRequestsQuery,
  noteSchema,
  patchRequestSchema,
} from '../validators/request.validators.js';
import {
  activityQuery,
  adminCreateSchema,
  adminPatchSchema,
  adminSetPasswordSchema,
  changePasswordSchema,
  enquiryListQuery,
  enquiryPatchSchema,
  invoiceCreateSchema,
  pageQuery,
  reviewListQuery,
  reviewPatchSchema,
  technicianPatchSchema,
  technicianSchema,
} from '../validators/admin.validators.js';

const router = Router();
const staff = requireRole('superadmin', 'admin', 'technician');
const managers = requireRole('superadmin', 'admin');
const superadmin = requireRole('superadmin');
const id = validate({ params: idParams });

router.use(protect);

// Any signed-in staff
router.get('/stats', staff, h(reqs.stats));
router.get('/requests', staff, validate({ query: listRequestsQuery }), h(reqs.listRequests));
router.get('/requests/:id', staff, id, h(reqs.getRequest));
router.patch(
  '/requests/:id',
  staff,
  id,
  validate({ body: patchRequestSchema }),
  h(reqs.patchRequest),
);
router.post(
  '/requests/:id/updates',
  staff,
  id,
  validate({ body: noteSchema }),
  h(reqs.addPublicUpdate),
);
router.post(
  '/requests/:id/remarks',
  staff,
  id,
  validate({ body: noteSchema }),
  h(reqs.addInternalRemark),
);
router.get('/appointments', staff, h(reqs.appointments));
router.get('/technicians', staff, h(techs.list));
router.patch(
  '/me/password',
  staff,
  validate({ body: changePasswordSchema }),
  h(users.changeOwnPassword),
);

// Admins
router.post(
  '/requests/:id/complete',
  managers,
  id,
  validate({ body: completeSchema }),
  h(reqs.completeRequest),
);
router.post(
  '/requests/:id/cancel',
  managers,
  id,
  validate({ body: cancelSchema }),
  h(reqs.cancelRequest),
);
router.post('/notifications/:id/retry', managers, id, h(reqs.retryRequestNotification));

router.post('/technicians', managers, validate({ body: technicianSchema }), h(techs.create));
router.patch(
  '/technicians/:id',
  managers,
  id,
  validate({ body: technicianPatchSchema }),
  h(techs.update),
);
router.delete('/technicians/:id', managers, id, h(techs.remove));

router.get('/invoices', managers, validate({ query: pageQuery }), h(invoices.list));
router.get('/invoices/eligible', managers, h(invoices.eligibleRequests));
router.post('/invoices', managers, validate({ body: invoiceCreateSchema }), h(invoices.create));
router.get('/invoices/:id', managers, id, h(invoices.get));
router.get('/invoices/:id/pdf', managers, id, h(invoices.pdf));

router.get('/reviews', managers, validate({ query: reviewListQuery }), h(misc.listReviews));
router.patch(
  '/reviews/:id',
  managers,
  id,
  validate({ body: reviewPatchSchema }),
  h(misc.moderateReview),
);
router.delete('/reviews/:id', managers, id, h(misc.deleteReview));

router.get('/enquiries', managers, validate({ query: enquiryListQuery }), h(misc.listEnquiries));
router.patch(
  '/enquiries/:id',
  managers,
  id,
  validate({ body: enquiryPatchSchema }),
  h(misc.updateEnquiry),
);
router.delete('/enquiries/:id', managers, id, h(misc.deleteEnquiry));

router.get('/activity', managers, validate({ query: activityQuery }), h(misc.listActivity));

// Superadmin only
router.get('/users', superadmin, h(users.listAdmins));
router.post('/users', superadmin, validate({ body: adminCreateSchema }), h(users.createAdmin));
router.patch(
  '/users/:id',
  superadmin,
  id,
  validate({ body: adminPatchSchema }),
  h(users.updateAdmin),
);
router.post(
  '/users/:id/password',
  superadmin,
  id,
  validate({ body: adminSetPasswordSchema }),
  h(users.setAdminPassword),
);

export default router;
