import {
  registerSchema,
  loginSchema,
} from '../../validations/authValidations.js';

describe('Registration Validation', () => {
  test('should accept valid registration data', () => {
    const userData = {
      username: 'tejasree',
      email: 'teja@example.com',
      password: 'password123',
    };

    const result = registerSchema.validate(userData);

    expect(result.error).toBeUndefined();
  });

  test('should reject invalid email', () => {
    const userData = {
      username: 'tejasree',
      email: 'invalid-email',
      password: 'password123',
    };

    const result = registerSchema.validate(userData);

    expect(result.error).toBeDefined();
  });

  test('should reject short password', () => {
    const userData = {
      username: 'tejasree',
      email: 'teja@example.com',
      password: '123',
    };

    const result = registerSchema.validate(userData);

    expect(result.error).toBeDefined();
  });
});

describe('Login Validation', () => {
  test('should accept valid login data', () => {
    const userData = {
      username: 'tejasree',
      password: 'password123',
    };

    const result = loginSchema.validate(userData);

    expect(result.error).toBeUndefined();
  });

  test('should reject missing username', () => {
    const userData = {
      password: 'password123',
    };

    const result = loginSchema.validate(userData);

    expect(result.error).toBeDefined();
  });
});

