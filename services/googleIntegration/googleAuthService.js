import {GoogleOAuthState} from '../../models/index.js';
import AppError from '../../utils/appError.js';
import {GoogleAccount} from '../../models/index.js';
import {encryptToken, decryptToken} from '../../utils/tokenEncryption.js';
import oauth2Client from '../../connections/googleOAuth.js';

// Store OAuth state
const googleAuth = async (userId, state, expiresAt) => {
  const oauthState = await GoogleOAuthState.create({
    userId,
    state,
    expiresAt,
  });

  return oauthState;
};

// Validate OAuth state
const validateAuthState = async (state) => {
  const matchingRecord = await GoogleOAuthState.findOne({
    where: {
      state,
    },
  });

  // Check whether state exists
  if (!matchingRecord) {
    throw new AppError('Invalid or already used OAuth state', 400);
  }

  // Check whether state has expired
  if (matchingRecord.expiresAt <= new Date()) {
    await matchingRecord.destroy();
    throw new AppError('OAuth state has expired. Please reconnect.', 400);
  }

  // Get authenticated user's ID
  const userId = matchingRecord.userId;

  // Delete state to prevent reuse
  await matchingRecord.destroy();

  return userId;
};

// Get valid Google access token
const googleAuthService = async (userId) => {
  const userGoogleAccount = await GoogleAccount.findOne({
    where: {
      userId,
    },
  });

  // Check whether Google account exists
  if (!userGoogleAccount || !userGoogleAccount.isConnected) {
    throw new AppError('Google Calendar is not connected', 400);
  }

  // Get encrypted tokens
  const accessToken = userGoogleAccount.accessToken;
  const refreshToken = userGoogleAccount.refreshToken;

  // Decrypt tokens
  const decryptedAccessToken = decryptToken(accessToken);
  const decryptedRefreshToken = refreshToken ?
    decryptToken(refreshToken) : null;

  const currentTime = new Date();

  // Initially use the existing access token
  let validAccessToken = decryptedAccessToken;

  // Check whether the access token has expired
  if (userGoogleAccount.tokenExpiryDate <= currentTime) {
    if (!decryptedRefreshToken) {
      throw new AppError(
          'Refresh token unavailable. Please reconnect Google Calendar.',
          400,
      );
    }

    // Set refresh token
    oauth2Client.setCredentials({
      refresh_token: decryptedRefreshToken,
    });

    let credentials;
    try {
      const response = await oauth2Client.refreshAccessToken();
      credentials = response.credentials;
    } catch (error) {
      const googleError = error.response?.data?.error;

      if (googleError === 'invalid_grant') {
        await userGoogleAccount.update({
          accessToken: null,
          refreshToken: null,
          tokenExpiryDate: null,
          isConnected: false,
        });

        throw new AppError(
            `Google Calendar authorization expired or was 
             revoked. Please reconnect your Google account.`,
            401,
        );
      }

      throw new AppError(
          `Unable to refresh Google 
          access token. Please try again later.`,
          502,
      );
    }

    // Validate refreshed credentials
    if (!credentials.access_token || !credentials.expiry_date) {
      throw new AppError('Unable to refresh Google access token', 500);
    }

    // Use the newly generated access token
    validAccessToken = credentials.access_token;

    // Encrypt the new access token
    const encryptedAccessToken = encryptToken(validAccessToken);

    // Update access token and expiry date in database
    await userGoogleAccount.update({
      accessToken: encryptedAccessToken,
      tokenExpiryDate: new Date(credentials.expiry_date),
    });
  }

  return {
    accessToken: validAccessToken,
    refreshToken: decryptedRefreshToken,
  };
};

const disconnectGoogleCalendar = async (userId) => {
  const accountDetails = await GoogleAccount.findOne({
    where: {
      userId: userId,
    },
  });

  if (!accountDetails) {
    throw new AppError('Google account not found', 404);
  }

  if (!accountDetails.isConnected) {
    throw new AppError('Google Calendar is already disconnected', 400);
  }

  if (!accountDetails.refreshToken) {
    throw new AppError(`Refresh token not found, 
        Please reconnect Google Calender`, 400);
  }

  const decryptedRefreshToken = decryptToken(accountDetails.refreshToken);

  try {
    await oauth2Client.revokeToken(decryptedRefreshToken);
  } catch (error) {
    const googleError = error.response?.data?.error;
    if (googleError !== 'invalid_token') {
      throw new AppError(`Unable to revoke access. 
          Please try again ${error}`, 502);
    }
  }

  await accountDetails.update({
    accessToken: null,
    refreshToken: null,
    tokenExpiryDate: null,
    isConnected: false,
  });

  return {
    message: 'Google Calendar disconnected successfully',
  };
};

export {googleAuth, validateAuthState,
  googleAuthService, disconnectGoogleCalendar};
