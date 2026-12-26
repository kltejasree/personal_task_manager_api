import {jest} from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcrypt';

jest.unstable_mockModule('../../connections/redis.js', () => ({
  redisClient: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

// Disable rate limiting only during tests
jest.unstable_mockModule('../../middleware/rateLimiter.js', () => ({
  default: (req, res, next) => next(),
}));

const {default: app} = await import('../../app.js');
const {User} = await import('../../models/index.js');

describe('Authentication API - Login', () => {
  let testUser;

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash('Test@12345', 10);

    testUser = await User.create({
      username: 'test_login_user',
      email: 'test_login@example.com',
      password: hashedPassword,
      isEmailVerified: true,
    });
  });

  afterAll(async () => {
    if (testUser) {
      await User.destroy({
        where: {id: testUser.id},
      });
    }
  });

  // 1. Successful login
  test('should login successfully with valid credentials', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'test_login_user',
          password: 'Test@12345',
        });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Login successful');
    expect(response.body.token).toBeDefined();
  });

  // 2. Incorrect password
  test('should reject incorrect password', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'test_login_user',
          password: 'WrongPassword123',
        });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe(
        'Invalid username or password',
    );
  });

  // 3. Non-existing username
  test('should reject non-existing username', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'unknown_user',
          password: 'Test@12345',
        });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe(
        'Invalid username or password',
    );
  });

  // 4. Missing username
  test('should reject missing username', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          password: 'Test@12345',
        });

    expect(response.statusCode).toBe(400);
  });

  // 5. Missing password
  test('should reject missing password', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'test_login_user',
        });

    expect(response.statusCode).toBe(400);
  });

  // 6. Empty username
  test('should reject empty username', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: '',
          password: 'Test@12345',
        });

    expect(response.statusCode).toBe(400);
  });

  // 7. Empty password
  test('should reject empty password', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'test_login_user',
          password: '',
        });

    expect(response.statusCode).toBe(400);
  });

  // 8. Invalid request body
  test('should reject empty request body', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({});

    expect(response.statusCode).toBe(400);
  });

  // 9. Token should be a string
  test('should return JWT token as a string', async () => {
    const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'test_login_user',
          password: 'Test@12345',
        });

    expect(response.statusCode).toBe(200);
    expect(typeof response.body.token).toBe('string');
  });

  // 10. Unknown route
  test('should return 404 for an unknown route', async () => {
    const response = await request(app)
        .get('/unknown-route');

    expect(response.statusCode).toBe(404);
  });
});
