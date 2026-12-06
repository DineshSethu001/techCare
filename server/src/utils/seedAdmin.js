/**
 * Create the first superadmin from SEED_ADMIN_* env vars.
 *   npm run seed:admin            → creates it if the email does not exist
 *   npm run seed:admin -- --reset → also resets the password / reactivates an existing account
 */
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/index.js';

const reset = process.argv.includes('--reset');

async function run() {
  const { SEED_ADMIN_NAME: name, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD: password } = env;
  const email = SEED_ADMIN_EMAIL?.toLowerCase();

  if (!name || !email || !password) {
    throw new Error('Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in server/.env');
  }
  if (password.length < 12) throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters');
  if (/change-me|password/i.test(password) && env.isProd) {
    throw new Error('Refusing to seed a placeholder password in production');
  }

  await connectDB();

  const existing = await Admin.findOne({ email }).select('+tokenVersion');
  if (existing && !reset) {
    console.info(
      `Admin ${email} already exists (role: ${existing.role}). Use --reset to reset its password.`,
    );
    return;
  }

  const passwordHash = await Admin.hashPassword(password);

  if (existing) {
    existing.set({ name, passwordHash, role: 'superadmin', isActive: true });
    existing.tokenVersion = (existing.tokenVersion ?? 0) + 1; // sign out old sessions
    await existing.save();
    console.info(`Superadmin ${email} reset.`);
  } else {
    await Admin.create({ name, email, passwordHash, role: 'superadmin' });
    console.info(`Superadmin ${email} created.`);
  }
}

run()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB().catch(() => {}));
