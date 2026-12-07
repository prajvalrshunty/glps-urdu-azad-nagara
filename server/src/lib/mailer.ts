import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

export function isSmtpConfigured(): boolean {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

function createTransport() {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

export async function sendSchoolNotification(subject: string, textBody: string): Promise<boolean> {
  if (!isSmtpConfigured()) {
    return false;
  }
  const to = env.smtp.notifyEmail || env.adminEmail;
  if (!to) {
    return false;
  }

  try {
    const transporter = createTransport();
    await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text: textBody,
    });
    return true;
  } catch (err) {
    logger.warn({ err }, 'Failed to send SMTP notification email');
    return false;
  }
}

export async function testSmtpConnection(testRecipient?: string): Promise<{ ok: boolean; message: string }> {
  if (!isSmtpConfigured()) {
    return { ok: false, message: 'SMTP environment variables (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured.' };
  }
  try {
    const transporter = createTransport();
    await transporter.verify();
    if (testRecipient) {
      await transporter.sendMail({
        from: env.smtp.from,
        to: testRecipient,
        subject: 'GLPS Urdu Azad Nagara – SMTP Test',
        text: 'This is a test email from the GLPS (Urdu) Azad Nagara school website admin panel.',
      });
    }
    return { ok: true, message: testRecipient ? `SMTP verified and test email sent to ${testRecipient}.` : 'SMTP connection verified successfully.' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown SMTP error';
    return { ok: false, message: msg };
  }
}
