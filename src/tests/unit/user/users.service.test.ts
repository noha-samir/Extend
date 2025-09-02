// Mock Sequelize before any imports
jest.mock('sequelize', () => {
  const originalModule = jest.requireActual('sequelize');
  return {
    ...originalModule,
    Sequelize: jest.fn().mockImplementation(() => ({
      define: jest.fn(),
      sync: jest.fn(),
      authenticate: jest.fn(),
    })),
  };
});

// Mock all database models
jest.mock('../../../database/models/User', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
  UserRole: {
    ADMIN: 'admin',
    CLIENT: 'client',
  },
}));

jest.mock('../../../database/models/Order', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
  OrderStatus: {
    DRAFT: 'draft',
    PENDING: 'pending',
    PAID: 'paid',
    CANCELLED: 'cancelled',
  },
}));

jest.mock('../../../database/models/Product', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
}));

jest.mock('../../../database/models/OrderItem', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAndCountAll: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  },
}));

jest.mock('../../../database/index', () => ({
  __esModule: true,
  default: {
    sync: jest.fn(),
    authenticate: jest.fn(),
  },
}));

jest.mock('../../../utils/query', () => ({
  buildListOptions: jest.fn(() => ({ where: {}, order: [] })),
}));

import { Request } from 'express';

import userService from '../../../modules/users/users.service';
import User, { UserRole } from '../../../database/models/User';
import {
  CreateUserInput,
  UpdateUserInput,
} from '../../../modules/users/users.validator';

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  password: 'hashedPassword123',
  firstName: 'John',
  lastName: 'Doe',
  role: UserRole.CLIENT,
  isActive: true,
  createdAt: new Date('2023-01-01'),
  updatedAt: new Date('2023-01-01'),
  deletedAt: null,
  update: jest.fn(),
  destroy: jest.fn(),
  restore: jest.fn(),
};

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (User.create as jest.Mock).mockResolvedValue(mockUser);
    (User.findByPk as jest.Mock).mockResolvedValue(mockUser);
    (User.findAndCountAll as jest.Mock).mockResolvedValue({
      count: 1,
      rows: [mockUser],
    });
  });

  describe('createNewUser', () => {
    it('should create a user successfully', async () => {
      const userData: CreateUserInput = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'client',
        isActive: true,
      };

      const result = await userService.createNewUser(userData);

      expect(User.create).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: expect.any(String), // hashed password
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
      });
      expect(result).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should hash password before creating user', async () => {
      const userData: CreateUserInput = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'client',
        isActive: true,
      };

      await userService.createNewUser(userData);

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({
          password: expect.not.stringContaining('password123'),
        })
      );
    });
  });

  describe('getUserById', () => {
    it('should return user when found', async () => {
      const result = await userService.getUserById('test-user-id');

      expect(User.findByPk).toHaveBeenCalledWith('test-user-id');
      expect(result).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should throw error when user not found', async () => {
      (User.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(userService.getUserById('non-existent-id')).rejects.toThrow(
        'User not found'
      );
    });
  });

  describe('getAllUsersWithPagination', () => {
    it('should return paginated user list', async () => {
      const mockRequest = {
        pagination: {
          page: 1,
          limit: 10,
          offset: 0,
        },
        enhancedPagination: {
          page: 1,
          limit: 10,
          offset: 0,
          sortBy: 'createdAt',
          sortOrder: 'desc',
          filters: {},
        },
      } as unknown as Request;

      const result = await userService.getAllUsersWithPagination(mockRequest);

      expect(User.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        order: [],
        limit: 10,
        offset: 0,
      });
      expect(result).toEqual({
        data: [
          {
            id: 'test-user-id',
            email: 'test@example.com',
            firstName: 'John',
            lastName: 'Doe',
            role: UserRole.CLIENT,
            isActive: true,
            createdAt: new Date('2023-01-01'),
            updatedAt: new Date('2023-01-01'),
            deletedAt: null,
          },
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      });
    });

    it('should throw error when pagination not available', async () => {
      const mockRequest = {} as unknown as Request;

      await expect(
        userService.getAllUsersWithPagination(mockRequest)
      ).rejects.toThrow('Enhanced pagination not available');
    });
  });

  describe('updateUserById', () => {
    it('should update user successfully', async () => {
      const updateData: UpdateUserInput = {
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const result = await userService.updateUserById(
        'test-user-id',
        updateData
      );

      expect(User.findByPk).toHaveBeenCalledWith('test-user-id');
      expect(mockUser.update).toHaveBeenCalledWith({
        firstName: 'Jane',
        lastName: 'Smith',
      });
      expect(result).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: null,
      });
    });

    it('should hash password when updating password', async () => {
      const updateData: UpdateUserInput = {
        password: 'newPassword123',
      };

      await userService.updateUserById('test-user-id', updateData);

      expect(mockUser.update).toHaveBeenCalledWith({
        password: expect.not.stringContaining('newPassword123'),
      });
    });

    it('should throw error when user not found', async () => {
      (User.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        userService.updateUserById('non-existent-id', { firstName: 'Jane' })
      ).rejects.toThrow('User not found');
    });
  });

  describe('softDeleteUserById', () => {
    it('should soft delete user successfully', async () => {
      const result = await userService.softDeleteUserById('test-user-id');

      expect(User.findByPk).toHaveBeenCalledWith('test-user-id');
      expect(mockUser.destroy).toHaveBeenCalled();
      expect(result).toEqual({ message: 'User deleted successfully' });
    });

    it('should throw error when user not found', async () => {
      (User.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        userService.softDeleteUserById('non-existent-id')
      ).rejects.toThrow('User not found');
    });
  });

  describe('restoreDeletedUserById', () => {
    it('should restore user successfully', async () => {
      const deletedUser = {
        ...mockUser,
        deletedAt: new Date('2023-01-01'),
      };
      (User.findByPk as jest.Mock).mockResolvedValue(deletedUser);

      const result = await userService.restoreDeletedUserById('test-user-id');

      expect(User.findByPk).toHaveBeenCalledWith('test-user-id', {
        paranoid: false,
      });
      expect(mockUser.restore).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01'),
        deletedAt: new Date('2023-01-01'),
      });
    });

    it('should throw error when user not found', async () => {
      (User.findByPk as jest.Mock).mockResolvedValue(null);

      await expect(
        userService.restoreDeletedUserById('non-existent-id')
      ).rejects.toThrow('User not found');
    });

    it('should throw error when user is not deleted', async () => {
      await expect(
        userService.restoreDeletedUserById('test-user-id')
      ).rejects.toThrow('User is not deleted');
    });
  });
});
