import crypto from 'node:crypto';
import {generateGoogleAuthUrl} from '../../connections/googleOAuth.js';
import oauth2Client from '../../connections/googleOAuth.js';
import {googleAuth, validateAuthState, googleAuthService,
  disconnectGoogleCalendar} from
  '../../services/googleIntegration/googleAuthService.js';
import {encryptToken} from '../../utils/tokenEncryption.js';
import {GoogleAccount} from '../../models/index.js';
import AppError from '../../utils/appError.js';

const connectGoogleCalendar = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const state = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await googleAuth(userId, state, expiresAt);

    const authUrl = generateGoogleAuthUrl(state);

    res.status(200).json({
      message: 'Google authorization URL generated successfully',
      authUrl,
    });
  } catch (error) {
    next(error);
  }
};

const googleCallback = async (req, res, next) => {
  try {
    // Get code and state
    const {code, state, error} = req.query;

    // Check Google authorization error
    if (error) {
      throw new AppError('Google authorization was denied', 400);
    }

    if (!code || !state) {
      throw new AppError('Authorization code or state is missing', 400);
    }

    // Validate state and get user ID
    const userId = await validateAuthState(state);

    // Exchange authorization code for tokens
    const {tokens} = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      throw new AppError('Google access token was not received', 400);
    }

    // Encrypt tokens
    const encryptedAccessToken = encryptToken(tokens.access_token);

    const encryptedRefreshToken = tokens.refresh_token ?
      encryptToken(tokens.refresh_token) : null;

    // Calculate token expiry date
    const tokenExpiryDate = tokens.expiry_date ?
      new Date(tokens.expiry_date) : null;

    // Save tokens in database
    const existingAccount = await GoogleAccount.findOne({
      where: {userId},
    });

    if (existingAccount) {
      await existingAccount.update({
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken ||
          existingAccount.refreshToken,
        tokenExpiryDate,
        isConnected: true,
      });
    } else {
      await GoogleAccount.create({
        userId,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiryDate,
        isConnected: true,
      });
    }

    // Send success response
    res.status(200).json({
      message: 'Google Calendar connected successfully',
    });
  } catch (error) {
    next(error);
  }
};

const testGoogleAuth = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const tokens = await googleAuthService(userId);

    res.status(200).json({
      message: 'Google access token retrieved successfully',
      hasAccessToken: Boolean(tokens.accessToken),
      hasRefreshToken: Boolean(tokens.refreshToken),
    });
  } catch (error) {
    next(error);
  }
};

const disconnectGoogleCalendarController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await disconnectGoogleCalendar(userId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};


export {connectGoogleCalendar, googleCallback,
  testGoogleAuth, disconnectGoogleCalendarController};
