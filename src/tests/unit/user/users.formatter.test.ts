import {
  formatUser,
  formatUserList,
} from '../../../modules/users/users.formatter';

describe('User Formatter', () => {
  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    password: 'hashedPassword123',
    firstName: 'John',
    lastName: 'Doe',
    role: 'client',
    isActive: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
    deletedAt: null,
  } as any;

  describe('formatUser', () => {
    it('should format single user correctly', () => {
      const formatted = formatUser(mockUser);

      expect(formatted).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'client',
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });

      // Should not include password
      expect(formatted).not.toHaveProperty('password');
    });

    it('should handle null deletedAt', () => {
      const userWithNullDeletedAt = {
        ...mockUser,
        deletedAt: null,
      };

      const formatted = formatUser(userWithNullDeletedAt);

      expect(formatted.deletedAt).toBe(null);
    });

    it('should handle undefined deletedAt', () => {
      const userWithUndefinedDeletedAt = {
        ...mockUser,
        deletedAt: undefined,
      };

      const formatted = formatUser(userWithUndefinedDeletedAt);

      expect(formatted.deletedAt).toBe(null);
    });
  });

  describe('formatUserList', () => {
    it('should format user list correctly', () => {
      const users = [
        mockUser,
        { ...mockUser, id: 'test-user-id-2', email: 'test2@example.com' },
      ];

      const formatted = formatUserList(users);

      expect(formatted).toHaveLength(2);
      expect(formatted[0]).toHaveProperty('id', 'test-user-id');
      expect(formatted[0]).toHaveProperty('email', 'test@example.com');
      expect(formatted[1]).toHaveProperty('id', 'test-user-id-2');
      expect(formatted[1]).toHaveProperty('email', 'test2@example.com');

      // Should not include password in any user
      formatted.forEach(user => {
        expect(user).not.toHaveProperty('password');
      });
    });

    it('should return empty array for empty input', () => {
      const formatted = formatUserList([]);

      expect(formatted).toEqual([]);
    });

    it('should handle single user in list', () => {
      const formatted = formatUserList([mockUser]);

      expect(formatted).toHaveLength(1);
      expect(formatted[0]).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'client',
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });
  });
});
