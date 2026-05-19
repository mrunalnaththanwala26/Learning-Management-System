import { User, ROLES } from '../models/User.js';
import { env } from '../config/env.js';

/**
 * Ensures one bootstrap ADMIN exists (creates from ADMIN_* env vars if missing).
 * Password is persisted only as a bcrypt hash via the User model `pre('save')` hook.
 *
 * Set SKIP_BOOTSTRAP_ADMIN=1 to disable (you can still run `npm run seed`).
 */
export async function ensureBootstrapAdmin() {
  if (env.skipBootstrapAdmin) {
    return;
  }

  const email = env.adminEmail.toLowerCase().trim();
  const exists = await User.exists({ email });
  if (exists) {
    return;
  }

  await User.create({
    name: env.adminName.trim(),
    email,
    password: env.adminPassword,
    role: ROLES.ADMIN,
  });

  console.log(
    `[bootstrap] Created ADMIN user ${email} (change ADMIN_PASSWORD in .env for production).`
  );
}
