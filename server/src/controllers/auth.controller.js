import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { Admin, BCRYPT_ROUNDS } from '../models/Admin.js';
import { AppError } from '../utils/AppError.js';
import { logActivity } from '../utils/activity.js';
import { business } from '../config/business.js';
import { emailEnabled, sendEmail } from '../services/notify/email.js';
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

// ---------- forgot / reset password ----------
const RESET_TTL_MIN = 30;
const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');
const RESET_SENT =
  'If that email belongs to an active account, a reset link is on its way. Check your inbox (and spam folder).';

export async function forgotPassword(req, res) {
  if (!emailEnabled) {
    throw new AppError(
      'Password reset by email is not set up yet. Ask the main admin to set a new password for you.',
      503,
      'EMAIL_DISABLED',
    );
  }
  const { email } = req.body;
  const admin = await Admin.findOne({ email, isActive: true });
  // Same answer whether or not the account exists, so emails cannot be probed.
  if (!admin) return res.json({ message: RESET_SENT });

  const token = crypto.randomBytes(32).toString('hex');
  admin.passwordResetHash = sha256(token);
  admin.passwordResetExpires = new Date(Date.now() + RESET_TTL_MIN * 60 * 1000);
  await admin.save();

  const link = `${env.CLIENT_URL[0]}/admin/reset-password?token=${token}`;
  try {
    await sendEmail({
      to: admin.email,
      subject: `Reset your ${business.name} admin password`,
      text: [
        `Hi ${admin.name},`,
        '',
        `Someone (hopefully you) asked to reset the password for your ${business.name} admin account.`,
        `Open this link to choose a new password. It works once and expires in ${RESET_TTL_MIN} minutes:`,
        '',
        link,
        '',
        'If you did not ask for this, you can ignore this email: your password stays the same.',
      ].join('\n'),
    });
  } catch (err) {
    console.error(`Password reset email to admin ${admin._id} failed:`, err.message);
    throw new AppError(
      'We could not send the reset email right now. Please try again later.',
      502,
      'EMAIL_FAILED',
    );
  }
  await logActivity(req, {
    admin: admin._id,
    action: 'auth.password_reset_requested',
    entity: 'Admin',
    entityId: admin._id,
  });
  res.json({ message: RESET_SENT });
}

export async function resetPassword(req, res) {
  const admin = await Admin.findOne({
    passwordResetHash: sha256(req.body.token),
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetHash +passwordResetExpires +tokenVersion');
  if (!admin || !admin.isActive) {
    throw new AppError(
      'This reset link is invalid or has expired. Please ask for a new one.',
      400,
      'RESET_INVALID',
    );
  }

  admin.passwordHash = await Admin.hashPassword(req.body.password);
  admin.passwordResetHash = undefined;
  admin.passwordResetExpires = undefined;
  admin.tokenVersion = (admin.tokenVersion ?? 0) + 1; // sign out every existing session
  await admin.save();

  await logActivity(req, {
    admin: admin._id,
    action: 'auth.password_reset',
    entity: 'Admin',
    entityId: admin._id,
  });
  res.json({ message: 'Your password has been reset. You can sign in now.' });
}
