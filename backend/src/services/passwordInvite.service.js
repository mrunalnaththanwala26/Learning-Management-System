import { env } from '../config/env.js';
import { generateRawToken, hashToken } from '../utils/cryptoToken.js';
import { sendTransactionalEmail } from './emailService.js';

function buildResetUrl(rawToken) {
  const base = env.clientOrigin.replace(/\/$/, '');
  return `${base}/reset-password?token=${encodeURIComponent(rawToken)}`;
}

/** Save hashed token + expiry on the user document and email a link to set password (new account). */
export async function sendInviteSetPasswordEmail(user) {
  const raw = generateRawToken();
  user.passwordResetToken = hashToken(raw);
  user.passwordResetExpires = new Date(Date.now() + env.passwordResetInviteTtlMs);
  await user.save({ validateModifiedOnly: true });

  const url = buildResetUrl(raw);
  const expiryHint = `This link expires in ${Math.round(env.passwordResetInviteTtlMs / 3600000)} hours.`;
  await sendTransactionalEmail({
    to: user.email,
    subject: 'Set up your LMS password',
    text: [
      `Hello ${user.name},`,
      '',
      'An administrator created your account. Set your password using this link (copy the whole line if it is not clickable):',
      url,
      '',
      expiryHint,
      '',
      'If you did not expect this message, you can ignore it.',
    ].join('\n'),
    html: inviteHtml(user.name, url, expiryHint),
  });
}

/** Forgot-password email (shorter TTL). */
export async function sendForgotPasswordEmail(user) {
  const raw = generateRawToken();
  user.passwordResetToken = hashToken(raw);
  user.passwordResetExpires = new Date(Date.now() + env.passwordResetForgotTtlMs);
  await user.save({ validateModifiedOnly: true });

  const url = buildResetUrl(raw);
  const expiryHint = `This link expires in ${Math.round(env.passwordResetForgotTtlMs / 60000)} minutes.`;
  await sendTransactionalEmail({
    to: user.email,
    subject: 'Reset your LMS password',
    text: [
      `Hello ${user.name},`,
      '',
      'We received a request to reset your password. Open this link (copy the whole line if it is not clickable):',
      url,
      '',
      expiryHint,
      '',
      'If you did not request this, you can ignore this email.',
    ].join('\n'),
    html: forgotHtml(user.name, url, expiryHint),
  });
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Escape URL for use in double-quoted HTML attributes. */
function escapeHref(url) {
  return String(url).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function forgotHtml(name, url, expiryHint) {
  return `<p>Hello ${escapeHtml(name)},</p>
<p>We received a request to reset your password. Use the button below, or copy the full link if your inbox hides buttons.</p>
<p><a href="${escapeHref(url)}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">Reset password</a></p>
<p style="margin-top:12px;font-size:13px;color:#374151;word-break:break-all;"><strong>Link:</strong><br/>${escapeHtml(url)}</p>
<p class="muted" style="font-size:12px;color:#6b7280;">${expiryHint}</p>`;
}

function inviteHtml(name, url, expiryHint) {
  return `<p>Hello ${escapeHtml(name)},</p>
<p>An administrator created your account. Click the button to choose your password, or use the link below if your inbox hides buttons.</p>
<p><a href="${escapeHref(url)}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">Set my password</a></p>
<p style="margin-top:12px;font-size:13px;color:#374151;word-break:break-all;"><strong>Link:</strong><br/>${escapeHtml(url)}</p>
<p class="muted" style="font-size:12px;color:#6b7280;">${expiryHint}</p>`;
}
