import { transporter, isEmailConfigured } from '../config/mailer.js';

const ROLE_LABELS = { sales_admin: 'Sales Admin', finance_admin: 'Finance Admin' };

export async function sendInviteEmail({ to, role, acceptUrl, invitedByName }) {
  if (!isEmailConfigured) {
    console.warn(`GMAIL_USER/GMAIL_APP_PASSWORD not set - skipping invite email to ${to}.`);
    return { sent: false };
  }

  const roleLabel = ROLE_LABELS[role] || role;

  await transporter.sendMail({
    from: `"Drevad" <${process.env.GMAIL_USER}>`,
    to,
    subject: `You've been invited as a ${roleLabel} on Drevad`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
        <div style="width: 40px; height: 40px; background: #0d9488; border-radius: 6px; color: white; font-weight: bold; font-size: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 24px;">R</div>
        <h2 style="color: #111827;">You're invited to join Drevad</h2>
        <p>${invitedByName ? `${invitedByName} has` : 'You have been'} invited you to join the admin team as a <strong>${roleLabel}</strong>.</p>
        <p>Click below to set your password and activate your account. This invite link expires in 7 days.</p>
        <a href="${acceptUrl}" style="display: inline-block; background: #0d9488; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Accept Invite
        </a>
        <p style="color: #6b7280; font-size: 13px; margin-top: 24px;">
          If the button doesn't work, copy and paste this link into your browser:<br />
          <a href="${acceptUrl}" style="color: #0d9488;">${acceptUrl}</a>
        </p>
      </div>
    `,
  });

  return { sent: true };
}
