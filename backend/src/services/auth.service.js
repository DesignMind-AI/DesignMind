import { env } from '../config/env.js';
import { OtpChallenge } from '../models/otp-challenge.model.js';
import { User } from '../models/user.model.js';
import { AppError } from '../utils/app-error.js';
import { generateOtp, hashOtp, otpHashesMatch } from '../utils/otp.js';
import { sendOtpEmail } from './email.service.js';

const INVALID_OTP_MESSAGE = 'The verification code is invalid or expired.';

async function issueOtp({ email, purpose }) {
  const now = new Date();
  const existingChallenge = await OtpChallenge.findOne({ email, purpose }).lean();

  if (existingChallenge?.updatedAt) {
    const elapsedSeconds = (now.getTime() - existingChallenge.updatedAt.getTime()) / 1000;
    if (elapsedSeconds < env.otpResendCooldownSeconds) {
      throw new AppError('Please wait before requesting another code.', 429);
    }
  }

  const otp = generateOtp();
  const expiresAt = new Date(now.getTime() + env.otpTtlMinutes * 60 * 1000);

  await OtpChallenge.findOneAndUpdate(
    { email, purpose },
    {
      $set: {
        codeHash: hashOtp(email, purpose, otp),
        expiresAt,
        attempts: 0,
        consumedAt: null,
      },
      $setOnInsert: { email, purpose },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );

  try {
    await sendOtpEmail({ to: email, otp, purpose });
  } catch (error) {
    await OtpChallenge.deleteOne({ email, purpose });
    throw error;
  }
}

async function consumeOtp({ email, purpose, otp }) {
  // Increment attempts atomically before comparing to prevent parallel guesses bypassing the limit.
  const challenge = await OtpChallenge.findOneAndUpdate(
    {
      email,
      purpose,
      expiresAt: { $gt: new Date() },
      consumedAt: null,
      attempts: { $lt: env.otpMaxAttempts },
    },
    { $inc: { attempts: 1 } },
    { new: false },
  )
    .select('+codeHash')
    .lean();

  if (!challenge) {
    throw new AppError(INVALID_OTP_MESSAGE, 400);
  }

  const receivedHash = hashOtp(email, purpose, otp);
  if (!otpHashesMatch(challenge.codeHash, receivedHash)) {
    throw new AppError(INVALID_OTP_MESSAGE, 400);
  }

  // Only one concurrent verification request can consume this challenge.
  const consumed = await OtpChallenge.updateOne(
    { _id: challenge._id, consumedAt: null },
    { $set: { consumedAt: new Date() } },
  );

  if (consumed.modifiedCount !== 1) {
    throw new AppError(INVALID_OTP_MESSAGE, 400);
  }
}

export async function requestSignupOtp({ name, email }) {
  const existingUser = await User.exists({ email });
  // Same public response is returned whether or not the email is already registered.
  if (existingUser) return;

  await issueOtp({ email, purpose: 'signup' });
}

export async function verifySignupOtp({ name, email, otp }) {
  await consumeOtp({ email, purpose: 'signup', otp });

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('An account with this email already exists. Please log in.', 409);
  }

  try {
    const user = await User.create({ name, email });
    return user;
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError('An account with this email already exists. Please log in.', 409);
    }
    throw error;
  }
}

export async function requestLoginOtp({ email }) {
  const userExists = await User.exists({ email });
  // Do not reveal whether an email is registered.
  if (!userExists) return;

  await issueOtp({ email, purpose: 'login' });
}

export async function verifyLoginOtp({ email, otp }) {
  await consumeOtp({ email, purpose: 'login', otp });
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError(INVALID_OTP_MESSAGE, 400);
  }

  return user;
}
