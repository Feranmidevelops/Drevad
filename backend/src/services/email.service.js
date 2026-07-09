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

// `to` is a comma-joined list of internal admin addresses (sales_admin +
// super_admin) - a plain distro-style send, not a per-customer email, so
// recipients seeing each other's addresses in `to` is fine.
export async function sendOrderPlacedEmail({ to, order }) {
  if (!isEmailConfigured) {
    console.warn(`GMAIL_USER/GMAIL_APP_PASSWORD not set - skipping order notification for order ${order.id}.`);
    return { sent: false };
  }
  if (!to) return { sent: false };

  const itemsHtml = order.items
    .map(
      (item) =>
        `<tr><td style="padding: 6px 12px 6px 0;">${item.product_name}</td><td style="padding: 6px 0; text-align: right;">×${item.quantity}</td><td style="padding: 6px 0 6px 12px; text-align: right;">₦${Number(item.price * item.quantity).toFixed(2)}</td></tr>`
    )
    .join('');

  await transporter.sendMail({
    from: `"Drevad" <${process.env.GMAIL_USER}>`,
    to,
    subject: `New order placed - #${order.id.slice(0, 8).toUpperCase()} (₦${Number(order.total).toFixed(2)})`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
        <div style="width: 40px; height: 40px; background: #0d9488; border-radius: 6px; color: white; font-weight: bold; font-size: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 24px;">R</div>
        <h2 style="color: #111827;">New order placed</h2>
        <p>Order #${order.id.slice(0, 8).toUpperCase()} - ${order.payment_method === 'card' ? 'paid by card' : 'pay on delivery'}</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">${itemsHtml}</table>
        <p style="font-weight: 600;">Total: ₦${Number(order.total).toFixed(2)}</p>
        <p style="color: #6b7280; font-size: 13px; margin-top: 24px;">Delivering to ${order.delivery_name}, ${order.delivery_address}</p>
      </div>
    `,
  });

  return { sent: true };
}

const ORDER_STATUS_COPY = {
  shipped: {
    subject: 'Your order has shipped',
    heading: 'Your order is on its way!',
    body: 'Good news - your order has shipped and is on its way to you.',
  },
  delivered: {
    subject: 'Your order has been delivered',
    heading: 'Your order has been delivered',
    body: 'Your order has been marked as delivered. We hope you enjoy it!',
  },
  cancelled: {
    subject: 'Your order has been cancelled',
    heading: 'Your order has been cancelled',
    body: 'Your order has been cancelled. If you were charged for this order, any applicable refund will be processed separately.',
  },
};

// Customer-facing - sent to the email the shopper entered at checkout
// (order.delivery_email), not necessarily their account email. Only called
// for the three statuses a customer actually needs to know about (see
// notifyOrderStatusChange in order.service.js) - "pending"/"processing"
// don't get an email.
export async function sendOrderStatusUpdateEmail({ to, order, status }) {
  if (!isEmailConfigured) {
    console.warn(`GMAIL_USER/GMAIL_APP_PASSWORD not set - skipping status notification for order ${order.id}.`);
    return { sent: false };
  }
  if (!to) return { sent: false };

  const copy = ORDER_STATUS_COPY[status];
  if (!copy) return { sent: false };

  const orderNumber = order.id.slice(0, 8).toUpperCase();
  const trackUrl = `${process.env.CLIENT_ORIGIN}/track-order/${order.id}`;

  await transporter.sendMail({
    from: `"Drevad" <${process.env.GMAIL_USER}>`,
    to,
    subject: `${copy.subject} - #${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
        <div style="width: 40px; height: 40px; background: #0d9488; border-radius: 6px; color: white; font-weight: bold; font-size: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 24px;">R</div>
        <h2 style="color: #111827;">${copy.heading}</h2>
        <p>Order #${orderNumber}</p>
        <p>${copy.body}</p>
        <a href="${trackUrl}" style="display: inline-block; background: #0d9488; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Track your order
        </a>
        <p style="color: #6b7280; font-size: 13px; margin-top: 24px;">
          If the button doesn't work, copy and paste this link into your browser:<br />
          <a href="${trackUrl}" style="color: #0d9488;">${trackUrl}</a>
        </p>
      </div>
    `,
  });

  return { sent: true };
}

export async function sendPasswordResetEmail({ to, resetUrl }) {
  if (!isEmailConfigured) {
    console.warn(`GMAIL_USER/GMAIL_APP_PASSWORD not set - skipping password reset email to ${to}.`);
    return { sent: false };
  }

  await transporter.sendMail({
    from: `"Drevad" <${process.env.GMAIL_USER}>`,
    to,
    subject: 'Reset your Drevad password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1f2937;">
        <div style="width: 40px; height: 40px; background: #0d9488; border-radius: 6px; color: white; font-weight: bold; font-size: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 24px;">R</div>
        <h2 style="color: #111827;">Reset your password</h2>
        <p>We received a request to reset the password on your Drevad account. This link expires in 60 minutes.</p>
        <a href="${resetUrl}" style="display: inline-block; background: #0d9488; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Reset password
        </a>
        <p style="color: #6b7280; font-size: 13px; margin-top: 24px;">
          If you didn't request this, you can safely ignore this email.<br />
          If the button doesn't work, copy and paste this link into your browser:<br />
          <a href="${resetUrl}" style="color: #0d9488;">${resetUrl}</a>
        </p>
      </div>
    `,
  });

  return { sent: true };
}
