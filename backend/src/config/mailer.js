import nodemailer from 'nodemailer';

const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;

export const isEmailConfigured = Boolean(GMAIL_USER && GMAIL_APP_PASSWORD);

// Gmail SMTP via an App Password (requires 2-Step Verification on the
// account). Not configured in dev by default - invite creation still works
// without it, just falls back to returning the link for manual sharing.
export const transporter = isEmailConfigured
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    })
  : null;
