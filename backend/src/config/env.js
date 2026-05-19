import dotenv from 'dotenv';

dotenv.config();

const requiredInProd = ['MONGODB_URI', 'JWT_SECRET'];

function validateEnv() {
  if (process.env.NODE_ENV === 'production') {
    for (const key of requiredInProd) {
      if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
      }
    }
  }
}

validateEnv();

/** Ensures password-reset emails contain absolute URLs (mailto clients reject bare host:port). */
function normalizeClientOrigin(input) {
  const raw = String(input ?? '')
    .trim()
    .replace(/\/+$/, '');
  if (!raw) return 'http://localhost:5173';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `http://${raw}`;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mern_lms',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@lms.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123456',
  adminName: process.env.ADMIN_NAME || 'System Administrator',
  /** Same origin the React app uses — password emails link here (scheme required in practice) */
  clientOrigin: normalizeClientOrigin(process.env.CLIENT_ORIGIN || ''),
  gmailEmail: process.env.GMAIL_EMAIL || '',
  gmailPassword: process.env.GMAIL_PASSWORD || '',
  /** Invitation “set password” link lifetime */
  passwordResetInviteTtlMs: Number(process.env.PASSWORD_RESET_INVITE_MS) || 48 * 60 * 60 * 1000,
  /** Forgot-password link lifetime */
  passwordResetForgotTtlMs: Number(process.env.PASSWORD_RESET_FORGOT_MS) || 60 * 60 * 1000,
  /** Local folder for chapter uploads (created automatically) */
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  /** Max chapter attachment size per file (bytes); default 1 GB */
  maxUploadBytes: Number(process.env.MAX_UPLOAD_BYTES) || 1024 * 1024 * 1024,

  /** POST /auth/forgot-password — max requests per IP per window */
  forgotPasswordRateLimitWindowMs:
    Number(process.env.FORGOT_PASSWORD_RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000,
  forgotPasswordRateLimitMax: Number(process.env.FORGOT_PASSWORD_RATE_LIMIT_MAX) || 5,

  /** After this many failed logins per IP, lock login for LOGIN_LOCKOUT_MS */
  loginFailureThreshold: Number(process.env.LOGIN_FAILURE_THRESHOLD) || 3,
  loginLockoutMs: Number(process.env.LOGIN_LOCKOUT_MS) || 15 * 60 * 1000,

  /** bcrypt salt rounds (stored hash strength). Typical 10–12. */
  bcryptRounds: Math.min(
    15,
    Math.max(10, Number(process.env.BCRYPT_ROUNDS) || 12)
  ),

  /** Disable auto-create of ADMIN on startup (`npm run seed` still works) */
  skipBootstrapAdmin:
    process.env.SKIP_BOOTSTRAP_ADMIN === 'true' || process.env.SKIP_BOOTSTRAP_ADMIN === '1',
};
