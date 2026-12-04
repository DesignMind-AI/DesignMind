import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

export function generateOtp() {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

export function hashOtp(email, purpose, otp) {
  return createHmac('sha256', env.otpSecret)
    .update(`${email}:${purpose}:${otp}`)
    .digest('hex');
}

export function otpHashesMatch(expectedHash, receivedHash) {
  const expected = Buffer.from(expectedHash, 'hex');
  const received = Buffer.from(receivedHash, 'hex');

  return expected.length === received.length && timingSafeEqual(expected, received);
}
