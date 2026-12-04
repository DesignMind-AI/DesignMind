import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

async function sendWithBrevo({ to, otp, purpose }) {
  const action = purpose === 'signup' ? 'finish creating your DesignMind account' : 'sign in to DesignMind';
  const payload = {
    sender: {
      name: env.brevoSenderName,
      email: env.brevoSenderEmail,
    },
    to: [{ email: to }],
    subject: 'Your DesignMind verification code',
    textContent: `Your DesignMind verification code is ${otp}. Use it to ${action}. It expires in ${env.otpTtlMinutes} minutes. If you did not request this code, ignore this email.`,
    htmlContent: `<div style="font-family:Arial,sans-serif;line-height:1.5"><h2>Verify your email</h2><p>Use this code to ${action}:</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${otp}</p><p>This code expires in ${env.otpTtlMinutes} minutes. If you did not request it, ignore this email.</p></div>`,
  };

  let response;
  try {
    response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': env.brevoApiKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    console.error('Brevo request failed:', error.message);
    throw new AppError('Unable to send verification email. Please try again.', 502);
  }

  if (!response.ok) {
    const providerResponse = await response.text().catch(() => '');
    console.error(`Brevo returned ${response.status}: ${providerResponse}`);
    throw new AppError('Unable to send verification email. Please try again.', 502);
  }
}

export async function sendOtpEmail({ to, otp, purpose }) {
  if (env.emailProvider === 'console') {
    // Development only. Never expose OTPs in production logs.
    console.info(`[LOCAL OTP] purpose=${purpose} recipient=${to} code=${otp}`);
    return;
  }

  if (env.emailProvider === 'brevo') {
    await sendWithBrevo({ to, otp, purpose });
    return;
  }

  throw new AppError('Email provider is not configured.', 500);
}
