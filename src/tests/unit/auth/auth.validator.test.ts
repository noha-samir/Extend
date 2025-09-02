import Joi from 'joi';
import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
} from '../../../modules/auth/auth.validator';

describe('Auth Validator', () => {
  describe('loginSchema', () => {
    it('should validate valid login data', () => {
      const validLoginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const { error, value } = loginSchema.validate(validLoginData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validLoginData);
    });

    it('should reject login without email', () => {
      const invalidLoginData = {
        password: 'password123',
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain('Email is required');
    });

    it('should reject login without password', () => {
      const invalidLoginData = {
        email: 'test@example.com',
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain('Password is required');
    });

    it('should reject login with empty email', () => {
      const invalidLoginData = {
        email: '',
        password: 'password123',
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        '"email" is not allowed to be empty'
      );
    });

    it('should reject login with empty password', () => {
      const invalidLoginData = {
        email: 'test@example.com',
        password: '',
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        '"password" is not allowed to be empty'
      );
    });

    it('should reject login with email too short', () => {
      const invalidLoginData = {
        email: 'ab',
        password: 'password123',
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Email must be a valid email address'
      );
    });

    it('should reject login with password too short', () => {
      const invalidLoginData = {
        email: 'test@example.com',
        password: '123',
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Password must be at least 6 characters long'
      );
    });

    it('should reject login with password too long', () => {
      const invalidLoginData = {
        email: 'test@example.com',
        password: 'a'.repeat(101), // 101 characters
      };

      const { error } = loginSchema.validate(invalidLoginData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Password must be less than or equal to 100 characters long'
      );
    });

    it('should accept login with valid email format', () => {
      const validLoginData = {
        email: 'valid@example.com',
        password: 'password123',
      };

      const { error, value } = loginSchema.validate(validLoginData);

      expect(error).toBeUndefined();
      expect(value.email).toBe('valid@example.com');
    });

    it('should accept login with valid password length', () => {
      const validLoginData = {
        email: 'test@example.com',
        password: 'validpass',
      };

      const { error, value } = loginSchema.validate(validLoginData);

      expect(error).toBeUndefined();
      expect(value.password).toBe('validpass');
    });

    it('should validate email with special characters', () => {
      const validLoginData = {
        email: 'user_123@example.com',
        password: 'password123',
      };

      const { error, value } = loginSchema.validate(validLoginData);

      expect(error).toBeUndefined();
      expect(value.email).toBe('user_123@example.com');
    });

    it('should validate email with numbers', () => {
      const validLoginData = {
        email: 'user123@example.com',
        password: 'password123',
      };

      const { error, value } = loginSchema.validate(validLoginData);

      expect(error).toBeUndefined();
      expect(value.email).toBe('user123@example.com');
    });

    it('should validate password with special characters', () => {
      const validLoginData = {
        email: 'test@example.com',
        password: 'P@ssw0rd!',
      };

      const { error, value } = loginSchema.validate(validLoginData);

      expect(error).toBeUndefined();
      expect(value.password).toBe('P@ssw0rd!');
    });
  });

  describe('registerSchema', () => {
    it('should validate valid registration data', () => {
      const validRegisterData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      };

      const { error, value } = registerSchema.validate(validRegisterData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validRegisterData);
    });

    it('should validate registration data with minimum required fields', () => {
      const minimalRegisterData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
      };

      const { error, value } = registerSchema.validate(minimalRegisterData);

      expect(error).toBeUndefined();
      expect(value).toEqual({
        ...minimalRegisterData,
        firstName: '',
        lastName: '',
        role: 'user',
      });
    });

    it('should reject registration without username', () => {
      const invalidRegisterData = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain('Username is required');
    });

    it('should reject registration without email', () => {
      const invalidRegisterData = {
        username: 'newuser',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain('Email is required');
    });

    it('should reject registration without password', () => {
      const invalidRegisterData = {
        username: 'newuser',
        email: 'newuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain('Password is required');
    });

    it('should reject registration with invalid email format', () => {
      const invalidRegisterData = {
        username: 'newuser',
        email: 'invalid-email',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Email must be a valid email address'
      );
    });

    it('should reject registration with password too short', () => {
      const invalidRegisterData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: '123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Password must be at least 6 characters long'
      );
    });

    it('should reject registration with username too short', () => {
      const invalidRegisterData = {
        username: 'ab',
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Username must be at least 3 characters long'
      );
    });

    it('should reject registration with username too long', () => {
      const invalidRegisterData = {
        username: 'a'.repeat(51), // 51 characters
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Username must be less than or equal to 50 characters long'
      );
    });

    it('should reject registration with invalid role', () => {
      const invalidRegisterData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'invalid_role',
      };

      const { error } = registerSchema.validate(invalidRegisterData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Role must be one of [user, admin, moderator]'
      );
    });

    it('should accept valid roles', () => {
      const validRoles = ['user', 'admin', 'moderator'];

      validRoles.forEach(role => {
        const validRegisterData = {
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
          role,
        };

        const { error } = registerSchema.validate(validRegisterData);

        expect(error).toBeUndefined();
      });
    });

    it('should set default values for optional fields', () => {
      const registerData = {
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
      };

      const { error, value } = registerSchema.validate(registerData);

      expect(error).toBeUndefined();
      expect(value.firstName).toBe('');
      expect(value.lastName).toBe('');
      expect(value.role).toBe('user');
    });

    it('should validate email with different formats', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'user+tag@example.org',
        '123@example.net',
      ];

      validEmails.forEach(email => {
        const validRegisterData = {
          username: 'newuser',
          email,
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
        };

        const { error } = registerSchema.validate(validRegisterData);

        expect(error).toBeUndefined();
      });
    });
  });

  describe('refreshTokenSchema', () => {
    it('should validate valid refresh token data', () => {
      const validRefreshData = {
        refreshToken: 'valid-refresh-token-here',
      };

      const { error, value } = refreshTokenSchema.validate(validRefreshData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validRefreshData);
    });

    it('should reject refresh without token', () => {
      const invalidRefreshData = {};

      const { error } = refreshTokenSchema.validate(invalidRefreshData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain('Refresh token is required');
    });

    it('should reject refresh with empty token', () => {
      const invalidRefreshData = {
        refreshToken: '',
      };

      const { error } = refreshTokenSchema.validate(invalidRefreshData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        '"refreshToken" is not allowed to be empty'
      );
    });

    it('should reject refresh with token too short', () => {
      const invalidRefreshData = {
        refreshToken: 'short',
      };

      const { error } = refreshTokenSchema.validate(invalidRefreshData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Refresh token must be at least 10 characters long'
      );
    });

    it('should reject refresh with token too long', () => {
      const invalidRefreshData = {
        refreshToken: 'a'.repeat(1001), // 1001 characters
      };

      const { error } = refreshTokenSchema.validate(invalidRefreshData);

      expect(error).toBeDefined();
      expect(error?.details[0]?.message).toContain(
        'Refresh token must be less than or equal to 1000 characters long'
      );
    });

    it('should accept refresh with valid token length', () => {
      const validRefreshData = {
        refreshToken: 'valid-refresh-token-with-appropriate-length',
      };

      const { error, value } = refreshTokenSchema.validate(validRefreshData);

      expect(error).toBeUndefined();
      expect(value.refreshToken).toBe(
        'valid-refresh-token-with-appropriate-length'
      );
    });

    it('should validate refresh token with special characters', () => {
      const validRefreshData = {
        refreshToken: 'valid-token_with.special+chars@123',
      };

      const { error, value } = refreshTokenSchema.validate(validRefreshData);

      expect(error).toBeUndefined();
      expect(value.refreshToken).toBe('valid-token_with.special+chars@123');
    });

    it('should validate refresh token with numbers', () => {
      const validRefreshData = {
        refreshToken: 'refresh123token456',
      };

      const { error, value } = refreshTokenSchema.validate(validRefreshData);

      expect(error).toBeUndefined();
      expect(value.refreshToken).toBe('refresh123token456');
    });
  });
});
