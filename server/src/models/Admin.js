import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { ADMIN_ROLES } from '../config/constants.js';

export const BCRYPT_ROUNDS = 12;

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ADMIN_ROLES, default: 'admin', required: true },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    // Bumped on password change / forced sign-out; tokens carrying an older value are rejected.
    tokenVersion: { type: Number, default: 0, select: false },
    // "Forgot password": SHA-256 of the emailed token (never the token itself) and its expiry.
    passwordResetHash: { type: String, select: false, index: { sparse: true } },
    passwordResetExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.tokenVersion;
        delete ret.passwordResetHash;
        delete ret.passwordResetExpires;
        delete ret.__v;
        return ret;
      },
    },
  },
);

adminSchema.statics.hashPassword = (plain) => bcrypt.hash(plain, BCRYPT_ROUNDS);

adminSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

export const Admin = mongoose.model('Admin', adminSchema);
