import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

function createTransport() {
  if (!env.gmailEmail || !env.gmailPassword) {
    return null;
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: env.gmailEmail,
      pass: env.gmailPassword,
    },
  });
}

/**
 * Sends transactional mail. Throws if SMTP is not configured or send fails.
 */
export async function sendTransactionalEmail({ to, subject, text, html }) {
  const transport = createTransport();
  if (!transport) {
    throw new Error(
      'Email is not configured. Set GMAIL_EMAIL and GMAIL_PASSWORD (Google App Password) in .env'
    );
  }

  await transport.sendMail({
    from: `"LMS" <${env.gmailEmail}>`,
    to,
    subject,
    text,
    html,
  });
}
