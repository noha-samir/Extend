import Joi from 'joi';
import {
  createUserSchema,
  updateUserSchema,
  updateProfileSchema,
} from '../../../modules/users/users.validator';

describe('User Validator', () => {
  describe('createUserSchema', () => {
    it('should validate valid user data', () => {
      const validUserData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'client',
        isActive: true,
      };

      const { error, value } = createUserSchema.validate(validUserData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUserData);
    });

    it('should validate user data with minimum required fields', () => {
      const minimalUserData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123',
      };

      const { error, value } = createUserSchema.validate(minimalUserData);

      expect(error).toBeUndefined();
      expect(value).toEqual({
        ...minimalUserData,
        role: 'client',
        isActive: true,
      });
    });

    it('should reject user without firstName', () => {
      const invalidUserData = {
        email: 'test@example.com',
        password: 'password123',
        lastName: 'Doe',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"firstName" is required'
      );
    });

    it('should reject user without lastName', () => {
      const invalidUserData = {
        firstName: 'John',
        email: 'test@example.com',
        password: 'password123',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"lastName" is required'
      );
    });

    it('should reject user without email', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"email" is required'
      );
    });

    it('should reject user without password', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"password" is required'
      );
    });

    it('should reject user with invalid email format', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        password: 'password123',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"email" must be a valid email'
      );
    });

    it('should reject user with password too short', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: '123',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"password" length must be at least 6 characters long'
      );
    });

    it('should reject user with firstName too long', () => {
      const invalidUserData = {
        firstName: 'a'.repeat(101), // 101 characters
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"firstName" length must be less than or equal to 100 characters long'
      );
    });

    it('should reject user with lastName too long', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'a'.repeat(101), // 101 characters
        email: 'test@example.com',
        password: 'password123',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"lastName" length must be less than or equal to 100 characters long'
      );
    });

    it('should reject user with invalid role', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123',
        role: 'invalid_role',
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"role" must be one of'
      );
    });

    it('should accept valid roles', () => {
      const validRoles = ['admin', 'client'];

      validRoles.forEach(role => {
        const validUserData = {
          firstName: 'John',
          lastName: 'Doe',
          email: 'test@example.com',
          password: 'password123',
          role,
        };

        const { error } = createUserSchema.validate(validUserData);

        expect(error).toBeUndefined();
      });
    });

    it('should set default values for optional fields', () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123',
      };

      const { error, value } = createUserSchema.validate(userData);

      expect(error).toBeUndefined();
      expect(value.firstName).toBe('John');
      expect(value.lastName).toBe('Doe');
      expect(value.role).toBe('client');
      expect(value.isActive).toBe(true);
    });

    it('should validate boolean isActive field', () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123',
        isActive: false,
      };

      const { error, value } = createUserSchema.validate(userData);

      expect(error).toBeUndefined();
      expect(value.isActive).toBe(false);
    });

    it('should reject user with invalid isActive type', () => {
      const invalidUserData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        password: 'password123',
        isActive: 'invalid', // Invalid value that can't be coerced to boolean
      };

      const { error } = createUserSchema.validate(invalidUserData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"isActive" must be a boolean'
      );
    });
  });

  describe('updateUserSchema', () => {
    it('should validate valid update data', () => {
      const validUpdateData = {
        email: 'updated@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'admin',
        isActive: false,
      };

      const { error, value } = updateUserSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUpdateData);
    });

    it('should validate update with single field', () => {
      const validUpdateData = {
        firstName: 'Jane',
      };

      const { error, value } = updateUserSchema.validate(validUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validUpdateData);
    });

    it('should reject update with invalid email format', () => {
      const invalidUpdateData = {
        email: 'invalid-email',
      };

      const { error } = updateUserSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"email" must be a valid email'
      );
    });

    it('should reject update with firstName too long', () => {
      const invalidUpdateData = {
        firstName: 'a'.repeat(101), // 101 characters
      };

      const { error } = updateUserSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"firstName" length must be less than or equal to 100 characters long'
      );
    });

    it('should reject update with lastName too long', () => {
      const invalidUpdateData = {
        lastName: 'a'.repeat(101), // 101 characters
      };

      const { error } = updateUserSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"lastName" length must be less than or equal to 100 characters long'
      );
    });

    it('should reject update with invalid role', () => {
      const invalidUpdateData = {
        role: 'invalid_role',
      };

      const { error } = updateUserSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"role" must be one of'
      );
    });

    it('should accept valid roles in updates', () => {
      const validRoles = ['admin', 'client'];

      validRoles.forEach(role => {
        const validUpdateData = { role };

        const { error } = updateUserSchema.validate(validUpdateData);

        expect(error).toBeUndefined();
      });
    });

    it('should validate partial updates', () => {
      const partialUpdateData = {
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const { error, value } = updateUserSchema.validate(partialUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(partialUpdateData);
    });

    it('should validate all fields together', () => {
      const completeUpdateData = {
        email: 'complete@example.com',
        firstName: 'Complete',
        lastName: 'Update',
        role: 'client',
        isActive: true,
      };

      const { error, value } = updateUserSchema.validate(completeUpdateData);

      expect(error).toBeUndefined();
      expect(value).toEqual(completeUpdateData);
    });

    it('should handle undefined values gracefully', () => {
      const updateData = {
        firstName: 'John',
        email: undefined,
        lastName: undefined,
        role: undefined,
        isActive: undefined,
      };

      const { error, value } = updateUserSchema.validate(updateData);

      expect(error).toBeUndefined();
      expect(value.firstName).toBe('John');
      expect(value.email).toBeUndefined();
      expect(value.lastName).toBeUndefined();
      expect(value.role).toBeUndefined();
      expect(value.isActive).toBeUndefined();
    });

    it('should validate boolean isActive field in updates', () => {
      const updateData = {
        isActive: false,
      };

      const { error, value } = updateUserSchema.validate(updateData);

      expect(error).toBeUndefined();
      expect(value.isActive).toBe(false);
    });

    it('should reject update with invalid isActive type', () => {
      const invalidUpdateData = {
        isActive: 'invalid', // Invalid value that can't be coerced to boolean
      };

      const { error } = updateUserSchema.validate(invalidUpdateData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"isActive" must be a boolean'
      );
    });
  });

  describe('updateProfileSchema', () => {
    it('should validate valid profile update data', () => {
      const validProfileData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
      };

      const { error, value } = updateProfileSchema.validate(validProfileData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validProfileData);
    });

    it('should validate profile update with single field', () => {
      const validProfileData = {
        firstName: 'Jane',
      };

      const { error, value } = updateProfileSchema.validate(validProfileData);

      expect(error).toBeUndefined();
      expect(value).toEqual(validProfileData);
    });

    it('should reject profile update with invalid email format', () => {
      const invalidProfileData = {
        email: 'invalid-email',
      };

      const { error } = updateProfileSchema.validate(invalidProfileData);

      expect(error).toBeDefined();
      expect((error as any).details[0].message).toContain(
        '"email" must be a valid email'
      );
    });

    it('should validate partial profile updates', () => {
      const partialProfileData = {
        lastName: 'Smith',
      };

      const { error, value } = updateProfileSchema.validate(partialProfileData);

      expect(error).toBeUndefined();
      expect(value).toEqual(partialProfileData);
    });

    it('should validate all profile fields together', () => {
      const completeProfileData = {
        firstName: 'Complete',
        lastName: 'Profile',
        email: 'complete@example.com',
      };

      const { error, value } =
        updateProfileSchema.validate(completeProfileData);

      expect(error).toBeUndefined();
      expect(value).toEqual(completeProfileData);
    });

    it('should handle undefined values gracefully in profile updates', () => {
      const profileData = {
        firstName: 'Test',
        email: undefined,
        lastName: undefined,
      };

      const { error, value } = updateProfileSchema.validate(profileData);

      expect(error).toBeUndefined();
      expect(value.firstName).toBe('Test');
      expect(value.email).toBeUndefined();
      expect(value.lastName).toBeUndefined();
    });
  });
});
