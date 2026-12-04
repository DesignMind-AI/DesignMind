import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address.')
  .max(254)
  .transform((value) => value.toLowerCase());

const otpSchema = z.string().trim().regex(/^\d{6}$/, 'OTP must be exactly 6 digits.');

export const requestSignupOtpSchema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters.').max(80),
  email: emailSchema,
});

export const verifySignupOtpSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  otp: otpSchema,
});

export const requestLoginOtpSchema = z.object({ email: emailSchema });
export const verifyLoginOtpSchema = z.object({ email: emailSchema, otp: otpSchema });
