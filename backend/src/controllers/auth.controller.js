import * as AuthService from '../services/auth.service.js';
import { signAccessToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import { env } from '../config/env.js';

const genericOtpMessage = 'If the account is eligible, a verification code has been sent.';

export async function requestSignupOtp(req, res) {
  await AuthService.requestSignupOtp(req.body);
  res.status(200).json({ success: true, message: genericOtpMessage });
}

export async function verifySignupOtp(req, res) {
  const user = await AuthService.verifySignupOtp(req.body);
  const token = signAccessToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    user: { id: user.id, name: user.name, email: user.email },
    ...(env.nodeEnv !== 'production' ? { token } : {}),
  });
}

export async function requestLoginOtp(req, res) {
  await AuthService.requestLoginOtp(req.body);
  res.status(200).json({ success: true, message: genericOtpMessage });
}

export async function verifyLoginOtp(req, res) {
  const user = await AuthService.verifyLoginOtp(req.body);
  const token = signAccessToken(user._id);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    user: { id: user.id, name: user.name, email: user.email },
    ...(env.nodeEnv !== 'production' ? { token } : {}),
  });
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
}

export function getCurrentUser(req, res) {
  res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  });
}
