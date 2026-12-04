import mongoose from 'mongoose';

const otpChallengeSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    purpose: { type: String, required: true, enum: ['signup', 'login'] },
    codeHash: { type: String, required: true, select: false },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0, min: 0 },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

// One active challenge per email and purpose. Issuing a new OTP replaces the old one.
otpChallengeSchema.index({ email: 1, purpose: 1 }, { unique: true });
// MongoDB removes expired challenges asynchronously; verification also checks expiresAt.
otpChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpChallenge = mongoose.model('OtpChallenge', otpChallengeSchema);
