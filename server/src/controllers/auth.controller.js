import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { Admin, BCRYPT_ROUNDS } from '../models/Admin.js';
import { AppError } from '../utils/AppError.js';
import { logActivity } from '../utils/activity.js';
import { clearAuthCookie, setAuthCookie, signToken, verifyToken } from '../utils/authCookie.js';

// Compared against when the email is unknown, so response time does not reveal
// which emails have accounts.
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser-not-a-real-password', BCRYPT_ROUNDS);
const INVALID = 'Incorrect email or password';

export async function login(req, res) {
  const { email, password, remember } = req.body;

  const admin = await Admin.findOne({ email }).select('+passwordHash +tokenVersion');
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);

  if (!admin || !ok) {
    await logActivity(req, {
      admin: admin?._id ?? null,
      action: 'auth.login_failed',
      entity: 'Admin',
      entityId: admin?._id,
      meta: { email },
    });
    throw new AppError(INVALID, 401, 'INVALID_CREDENTIALS');
  }
  if (!admin.isActive) {
    await logActivity(req, {
      admin: admin._id,
      action: 'auth.login_blocked',
      entity: 'Admin',
      entityId: admin._id,
    });
    throw new AppError(
      'This account has been deactivated. Contact a superadmin.',
      403,
      'ACCOUNT_DISABLED',
    );
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  setAuthCookie(res, signToken(admin), remember);
  await logActivity(req, {
    admin: admin._id,
    action: 'auth.login',
    entity: 'Admin',
    entityId: admin._id,
    meta: { remember },
  });

  res.json({ admin: admin.toJSON() });
}

export async function logout(req, res) {
  // Not behind `protect`, so an expired session can still be cleared.
  const token = req.cookies?.[env.COOKIE_NAME];
  if (token) {
    try {
      const { sub } = verifyToken(token);
      await logActivity(req, { admin: sub, action: 'auth.logout', entity: 'Admin', entityId: sub });
    } catch {
      /* expired or invalid token: nothing to log */
    }
  }
  clearAuthCookie(res);
  res.status(204).end();
}

export async function me(req, res) {
  res.json({ admin: req.admin.toJSON() });
}
