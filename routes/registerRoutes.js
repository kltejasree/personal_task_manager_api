import express from 'express';
const router = express.Router();
import {register, validateEmailOtp} from
  '../controllers/registrationController.js';
import rateLimiter from '../middleware/rateLimiter.js';
const registerRoute = router.post('/register', rateLimiter, register);
const validateOtpRoute = router.post('/verify-email',
    rateLimiter, validateEmailOtp);
export {registerRoute, validateOtpRoute};
