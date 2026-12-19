import { Admin } from '../../models/index.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity } from '../../utils/activity.js';
import { setAuthCookie, signToken } from '../../utils/authCookie.js';

export async function changeOwnPassword(req, res) {
  const admin = await Admin.findById(req.admin._id).select('+passwordHash +tokenVersion');
  if (!(await admin.comparePassword(req.body.currentPassword))) {
    throw new AppError('Your current password is incorrect', 400, 'WRONG_PASSWORD', [
      { field: 'currentPassword', message: 'Incorrect password' },
    ]);
  }
  admin.passwordHash = await Admin.hashPassword(req.body.newPassword);
  admin.tokenVersion = (admin.tokenVersion ?? 0) + 1; // signs out other sessions
  await admin.save();
  setAuthCookie(res, signToken(admin), false);
  await logActivity(req, { action: 'auth.password_change', entity: 'Admin', entityId: admin._id });
  res.json({ message: 'Password updated. Other sessions have been signed out.' });
}

export async function listAdmins(_req, res) {
  const items = await Admin.find().sort({ createdAt: 1 }).lean();
  res.json({ items: items.map(({ passwordHash: _p, tokenVersion: _t, __v: _v, ...a }) => a) });
}

export async function createAdmin(req, res) {
  const { name, email, password, role } = req.body;
  const admin = await Admin.create({
    name,
    email,
    role,
    passwordHash: await Admin.hashPassword(password),
  });
  await logActivity(req, {
    action: 'admin.create',
    entity: 'Admin',
    entityId: admin._id,
    meta: { email, role },
  });
  res.status(201).json({ admin });
}

export async function updateAdmin(req, res) {
  const self = String(req.admin._id) === req.params.id;
  if (self && (req.body.isActive === false || (req.body.role && req.body.role !== 'superadmin'))) {
    throw AppError.badRequest('You cannot deactivate or demote your own account');
  }
  const admin = await Admin.findById(req.params.id).select('+tokenVersion');
  if (!admin) throw AppError.notFound('Admin not found');
  if (
    (req.body.isActive === false || (req.body.role && req.body.role !== admin.role)) &&
    admin.role === 'superadmin'
  ) {
    const others = await Admin.countDocuments({
      role: 'superadmin',
      isActive: true,
      _id: { $ne: admin._id },
    });
    if (!others) throw AppError.badRequest('There must be at least one active superadmin');
  }
  const revoke = req.body.isActive === false || (req.body.role && req.body.role !== admin.role);
  admin.set(req.body);
  if (revoke) admin.tokenVersion = (admin.tokenVersion ?? 0) + 1;
  await admin.save();
  await logActivity(req, {
    action: 'admin.update',
    entity: 'Admin',
    entityId: admin._id,
    meta: req.body,
  });
  res.json({ admin });
}

/** Superadmin sets a new password for a staff member (e.g. they forgot it). */
export async function setAdminPassword(req, res) {
  if (String(req.admin._id) === req.params.id) {
    throw AppError.badRequest('Use "Change password" to change your own password');
  }
  const admin = await Admin.findById(req.params.id).select(
    '+tokenVersion +passwordResetHash +passwordResetExpires',
  );
  if (!admin) throw AppError.notFound('Admin not found');
  admin.passwordHash = await Admin.hashPassword(req.body.password);
  admin.passwordResetHash = undefined;
  admin.passwordResetExpires = undefined;
  admin.tokenVersion = (admin.tokenVersion ?? 0) + 1; // sign them out everywhere
  await admin.save();
  await logActivity(req, {
    action: 'admin.password_set',
    entity: 'Admin',
    entityId: admin._id,
    meta: { email: admin.email },
  });
  res.json({ message: `New password set for ${admin.name}. They have been signed out.` });
}
