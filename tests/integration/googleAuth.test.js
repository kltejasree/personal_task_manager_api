import {jest} from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import {randomUUID} from 'crypto';

// Mock Redis
jest.unstable_mockModule('../../connections/redis.js', () => ({
  redisClient: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

// Mock rate limiter
jest.unstable_mockModule('../../middleware/rateLimiter.js', () => ({
  default: (req, res, next) => next(),
}));

// Mock task reminder queue
jest.unstable_mockModule('../../queues/taskReminderJob.js', () => ({
  scheduleTaskReminder: jest.fn(),
  cancelTaskReminder: jest.fn(),
}));

// Mock Google Calendar queue
jest.unstable_mockModule('../../queues/googleCalendarJobs.js', () => ({
  enqueueCalendarCreate: jest.fn(),
  enqueueCalendarUpdate: jest.fn(),
  enqueueCalendarDelete: jest.fn(),
}));

// Mock MinIO
jest.unstable_mockModule('../../connections/minio.js', () => ({
  minioClient: {
    send: jest.fn(),
  },
}));

// Mock Google OAuth client
const mockOAuth2Client = {
  generateAuthUrl: jest.fn(),
  getToken: jest.fn(),
  setCredentials: jest.fn(),
  refreshAccessToken: jest.fn(),
  revokeToken: jest.fn(),
};

jest.unstable_mockModule('../../connections/googleOAuth.js', () => ({
  default: mockOAuth2Client,
  generateGoogleAuthUrl: jest.fn(),
}));

// Import application after registering mocks
const {default: app} = await import('../../app.js');

const {
  User,
  GoogleOAuthState,
  GoogleAccount,
} = await import('../../models/index.js');

const config = (await import('../../config/index.js')).default;

const {generateGoogleAuthUrl} =
  await import('../../connections/googleOAuth.js');

const {
  encryptToken,
  decryptToken,
} = await import('../../utils/tokenEncryption.js');

// Test data
let testUser;
let token;

// Helper: create or update Google account
const createGoogleAccount = async (overrides = {}) => {
  const accountData = {
    accessToken: encryptToken('test-access-token'),
    refreshToken: encryptToken('test-refresh-token'),
    tokenExpiryDate: new Date(Date.now() + 60 * 60 * 1000),
    isConnected: true,
    ...overrides,
  };

  const existingAccount = await GoogleAccount.findOne({
    where: {userId: testUser.id},
  });

  if (existingAccount) {
    await existingAccount.update(accountData);
    return existingAccount;
  }

  return GoogleAccount.create({
    userId: testUser.id,
    ...accountData,
  });
};

// Create test user
beforeAll(async () => {
  const uniqueId = randomUUID();

  const hashedPassword = await bcrypt.hash('TestPassword123', 10);

  testUser = await User.create({
    username: `googleuser_${uniqueId}`,
    email: `googleuser_${uniqueId}@example.com`,
    password: hashedPassword,
    isEmailVerified: true,
  });

  token = jwt.sign(
      {
        id: testUser.id,
        username: testUser.username,
      },
      config.jwt.secret,
      {expiresIn: config.jwt.expiresIn},
  );
});

// Clean database and reset mocks before every test
beforeEach(async () => {
  await GoogleAccount.destroy({
    where: {userId: testUser.id},
  });

  await GoogleOAuthState.destroy({
    where: {userId: testUser.id},
  });

  generateGoogleAuthUrl.mockReset();

  mockOAuth2Client.getToken.mockReset();
  mockOAuth2Client.setCredentials.mockReset();
  mockOAuth2Client.refreshAccessToken.mockReset();
  mockOAuth2Client.revokeToken.mockReset();
});

// Cleanup
afterAll(async () => {
  if (!testUser) return;

  await GoogleOAuthState.destroy({
    where: {userId: testUser.id},
  });

  await GoogleAccount.destroy({
    where: {userId: testUser.id},
  });

  await User.destroy({
    where: {id: testUser.id},
  });
});

describe('Google OAuth Integration Tests', () => {
  // CONNECT GOOGLE CALENDAR

  describe('GET /auth/google', () => {
    test('should generate Google authorization URL', async () => {
      generateGoogleAuthUrl.mockReturnValue(
          'https://accounts.google.com/test-auth',
      );

      const response = await request(app)
          .get('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);

      expect(response.body.message).toBe(
          'Google authorization URL generated successfully',
      );

      expect(response.body.authUrl).toBe(
          'https://accounts.google.com/test-auth',
      );

      const savedState = await GoogleOAuthState.findOne({
        where: {userId: testUser.id},
      });

      expect(savedState).not.toBeNull();
      expect(savedState.state).toBeTruthy();
      expect(savedState.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    test('should reject request without authentication', async () => {
      const response = await request(app).get('/auth/google');

      expect(response.status).toBe(401);
    });

    test('should reject invalid JWT token', async () => {
      const response = await request(app)
          .get('/auth/google')
          .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });
  });

  // GOOGLE OAUTH CALLBACK

  describe('GET /auth/google/callback', () => {
    test('should connect Google Calendar successfully', async () => {
      const state = randomUUID();

      await GoogleOAuthState.create({
        userId: testUser.id,
        state,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      mockOAuth2Client.getToken.mockResolvedValue({
        tokens: {
          access_token: 'google-access-token',
          refresh_token: 'google-refresh-token',
          expiry_date: Date.now() + 60 * 60 * 1000,
        },
      });

      const response = await request(app)
          .get('/auth/google/callback')
          .query({
            code: 'test-authorization-code',
            state,
          });

      expect(response.status).toBe(200);

      expect(response.body.message).toBe(
          'Google Calendar connected successfully',
      );

      const account = await GoogleAccount.findOne({
        where: {userId: testUser.id},
      });

      expect(account).not.toBeNull();
      expect(account.isConnected).toBe(true);
      expect(decryptToken(account.accessToken)).toBe(
          'google-access-token',
      );
      expect(decryptToken(account.refreshToken)).toBe(
          'google-refresh-token',
      );

      const savedState = await GoogleOAuthState.findOne({
        where: {state},
      });

      expect(savedState).toBeNull();
    });

    test('should reject denied Google authorization', async () => {
      const response = await request(app)
          .get('/auth/google/callback')
          .query({error: 'access_denied'});

      expect(response.status).toBe(400);
    });

    test('should reject missing authorization code', async () => {
      const response = await request(app)
          .get('/auth/google/callback')
          .query({state: randomUUID()});

      expect(response.status).toBe(400);
    });

    test('should reject missing OAuth state', async () => {
      const response = await request(app)
          .get('/auth/google/callback')
          .query({code: 'test-code'});

      expect(response.status).toBe(400);
    });

    test('should reject invalid OAuth state', async () => {
      const response = await request(app)
          .get('/auth/google/callback')
          .query({
            code: 'test-code',
            state: randomUUID(),
          });

      expect(response.status).toBe(400);
    });

    test('should reject expired OAuth state', async () => {
      const state = randomUUID();

      await GoogleOAuthState.create({
        userId: testUser.id,
        state,
        expiresAt: new Date(Date.now() - 60 * 1000),
      });

      const response = await request(app)
          .get('/auth/google/callback')
          .query({
            code: 'test-code',
            state,
          });

      expect(response.status).toBe(400);

      const savedState = await GoogleOAuthState.findOne({
        where: {state},
      });

      expect(savedState).toBeNull();
    });

    test('should reject missing Google access token', async () => {
      const state = randomUUID();

      await GoogleOAuthState.create({
        userId: testUser.id,
        state,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      mockOAuth2Client.getToken.mockResolvedValue({
        tokens: {
          refresh_token: 'test-refresh-token',
        },
      });

      const response = await request(app)
          .get('/auth/google/callback')
          .query({
            code: 'test-code',
            state,
          });

      expect(response.status).toBe(400);
    });

    test('should handle Google token exchange failure', async () => {
      const state = randomUUID();

      await GoogleOAuthState.create({
        userId: testUser.id,
        state,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      mockOAuth2Client.getToken.mockRejectedValue(
          new Error('Google token exchange failed'),
      );

      const response = await request(app)
          .get('/auth/google/callback')
          .query({
            code: 'test-code',
            state,
          });

      expect(response.status).toBe(500);
    });
  });

  // GET GOOGLE ACCESS TOKEN

  describe('GET /auth/google/token', () => {
    test('should retrieve existing Google access token', async () => {
      await createGoogleAccount();

      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.hasAccessToken).toBe(true);
      expect(response.body.hasRefreshToken).toBe(true);
    });

    test('should reject request without authentication', async () => {
      const response = await request(app)
          .get('/auth/google/token');

      expect(response.status).toBe(401);
    });

    test(`should reject request when 
        Google account does not exist`, async () => {
      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
    });

    test('should reject disconnected Google account', async () => {
      await createGoogleAccount({
        isConnected: false,
      });

      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
    });

    test(`should reject expired access 
        token without refresh token`, async () => {
      await createGoogleAccount({
        tokenExpiryDate: new Date(Date.now() - 60 * 1000),
        refreshToken: null,
      });

      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
    });

    test('should refresh expired access token successfully', async () => {
      await createGoogleAccount({
        tokenExpiryDate: new Date(Date.now() - 60 * 1000),
      });

      mockOAuth2Client.refreshAccessToken.mockResolvedValue({
        credentials: {
          access_token: 'new-google-access-token',
          expiry_date: Date.now() + 60 * 60 * 1000,
        },
      });

      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.hasAccessToken).toBe(true);

      expect(mockOAuth2Client.setCredentials).toHaveBeenCalledWith({
        refresh_token: 'test-refresh-token',
      });

      const account = await GoogleAccount.findOne({
        where: {userId: testUser.id},
      });

      expect(decryptToken(account.accessToken)).toBe(
          'new-google-access-token',
      );
    });

    test(`should disconnect account when Google
        returns invalid_grant`, async () => {
      await createGoogleAccount({
        tokenExpiryDate: new Date(Date.now() - 60 * 1000),
      });

      const error = new Error('Invalid grant');

      error.response = {
        data: {
          error: 'invalid_grant',
        },
      };

      mockOAuth2Client.refreshAccessToken.mockRejectedValue(error);

      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(401);

      const account = await GoogleAccount.findOne({
        where: {userId: testUser.id},
      });

      expect(account.isConnected).toBe(false);
      expect(account.accessToken).toBeNull();
      expect(account.refreshToken).toBeNull();
    });

    test('should handle Google refresh server error', async () => {
      await createGoogleAccount({
        tokenExpiryDate: new Date(Date.now() - 60 * 1000),
      });

      mockOAuth2Client.refreshAccessToken.mockRejectedValue(
          new Error('Google server error'),
      );

      const response = await request(app)
          .get('/auth/google/token')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(502);
    });
  });

  // DISCONNECT GOOGLE CALENDAR

  describe('DELETE /auth/google', () => {
    test('should disconnect Google Calendar successfully', async () => {
      await createGoogleAccount();

      mockOAuth2Client.revokeToken.mockResolvedValue({});

      const response = await request(app)
          .delete('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);

      expect(response.body.message).toBe(
          'Google Calendar disconnected successfully',
      );

      expect(mockOAuth2Client.revokeToken).toHaveBeenCalledWith(
          'test-refresh-token',
      );

      const account = await GoogleAccount.findOne({
        where: {userId: testUser.id},
      });

      expect(account.isConnected).toBe(false);
      expect(account.accessToken).toBeNull();
      expect(account.refreshToken).toBeNull();
      expect(account.tokenExpiryDate).toBeNull();
    });

    test('should reject request without authentication', async () => {
      const response = await request(app)
          .delete('/auth/google');

      expect(response.status).toBe(401);
    });

    test(`should reject disconnect when
        Google account does not exist`, async () => {
      const response = await request(app)
          .delete('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
    });

    test('should reject already disconnected Google account', async () => {
      await createGoogleAccount({
        isConnected: false,
      });

      const response = await request(app)
          .delete('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
    });

    test('should reject disconnect when refresh token is missing', async () => {
      await createGoogleAccount({
        refreshToken: null,
      });

      const response = await request(app)
          .delete('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
    });

    test(`should disconnect even when Google 
        returns invalid_token`, async () => {
      await createGoogleAccount();

      const error = new Error('Invalid token');

      error.response = {
        data: {
          error: 'invalid_token',
        },
      };

      mockOAuth2Client.revokeToken.mockRejectedValue(error);

      const response = await request(app)
          .delete('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);

      const account = await GoogleAccount.findOne({
        where: {userId: testUser.id},
      });

      expect(account.isConnected).toBe(false);
    });

    test('should handle Google token revocation failure', async () => {
      await createGoogleAccount();

      mockOAuth2Client.revokeToken.mockRejectedValue(
          new Error('Google server error'),
      );

      const response = await request(app)
          .delete('/auth/google')
          .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(502);

      const account = await GoogleAccount.findOne({
        where: {userId: testUser.id},
      });

      expect(account.isConnected).toBe(true);
    });
  });
});
