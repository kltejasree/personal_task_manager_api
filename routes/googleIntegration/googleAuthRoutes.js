import express from 'express';
import {connectGoogleCalendar, googleCallback, testGoogleAuth,
  disconnectGoogleCalendarController}
  from '../../controllers/googleIntegration/googleauthController.js';
import {authMiddleware} from '../../middleware/authMiddleware.js';
const router = express.Router();
const googleAuthRoute = router.get('/google',
    authMiddleware, connectGoogleCalendar);
const googleCallbackRoute = router.get('/google/callback', googleCallback);
const testAuth = router.get('/google/token', authMiddleware, testGoogleAuth);
const disconnectGoogleCalendarRoute = router.delete('/google', authMiddleware,
    disconnectGoogleCalendarController);

export {googleAuthRoute, googleCallbackRoute, testAuth,
  disconnectGoogleCalendarRoute};

