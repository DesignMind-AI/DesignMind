import { Router } from 'express';
import * as AuthController from '../controllers/auth.controller.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validateBody } from '../middlewares/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { otpRequestLimiter, otpVerifyLimiter } from '../middlewares/rate-limiters.js';
import {
  requestSignupOtpSchema,
  verifySignupOtpSchema,
  requestLoginOtpSchema,
  verifyLoginOtpSchema,
} from '../validators/auth.validators.js';

const router = Router();

router.post(
  '/signup/request-otp',
  otpRequestLimiter,
  validateBody(requestSignupOtpSchema),
  asyncHandler(AuthController.requestSignupOtp),
);
router.post(
  '/signup/verify-otp',
  otpVerifyLimiter,
  validateBody(verifySignupOtpSchema),
  asyncHandler(AuthController.verifySignupOtp),
);
router.post(
  '/login/request-otp',
  otpRequestLimiter,
  validateBody(requestLoginOtpSchema),
  asyncHandler(AuthController.requestLoginOtp),
);
router.post(
  '/login/verify-otp',
  otpVerifyLimiter,
  validateBody(verifyLoginOtpSchema),
  asyncHandler(AuthController.verifyLoginOtp),
);

router.post('/logout', AuthController.logout);
router.get('/me', authenticate, AuthController.getCurrentUser);

export default router;
