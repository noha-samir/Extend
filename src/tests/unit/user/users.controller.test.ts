import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import usersController from '../../../modules/users/users.controller';
import usersService from '../../../modules/users/users.service';
import { MESSAGES } from '../../../constants/messages';
import { UserRole } from '../../../database/models/User';

// Mock the users service
jest.mock('../../../modules/users/users.service');

// Mock Joi validation
jest.mock('../../../modules/users/users.validator', () => ({
  createUserSchema: {
    validate: jest.fn(),
  },
  updateUserSchema: {
    validate: jest.fn(),
  },
}));

const mockedUsersService = usersService as jest.Mocked<typeof usersService>;
const {
  createUserSchema,
  updateUserSchema,
} = require('../../../modules/users/users.validator');

describe('Users Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('list', () => {
    it('should return users list successfully', async () => {
      const mockUsers = [
        {
          id: '1',
          email: 'user1@example.com',
          firstName: 'John',
          lastName: 'Doe',
          role: UserRole.CLIENT,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
        {
          id: '2',
          email: 'user2@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          role: UserRole.ADMIN,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
      ];
      const mockPagination = {
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
      };

      mockRequest = {
        enhancedPagination: {
          page: 1,
          limit: 10,
          offset: 0,
          sortBy: 'createdAt',
          sortOrder: 'desc',
          filters: {},
        },
      };

      mockedUsersService.getAllUsersWithPagination.mockResolvedValue({
        data: mockUsers,
        pagination: mockPagination,
      });

      await usersController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        data: mockUsers,
        pagination: mockPagination,
      });
    });

    it('should handle service errors gracefully', async () => {
      mockRequest = {
        enhancedPagination: {
          page: 1,
          limit: 10,
          offset: 0,
          sortBy: 'createdAt',
          sortOrder: 'desc',
          filters: {},
        },
      };

      mockedUsersService.getAllUsersWithPagination.mockRejectedValue(
        new Error('Service error')
      );

      await usersController.list(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Service error',
      });
    });
  });

  describe('get', () => {
    it('should return user by ID successfully', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      mockRequest = {
        params: { id: '1' },
      };

      mockedUsersService.getUserById.mockResolvedValue(mockUser);

      await usersController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(mockResponse.json).toHaveBeenCalledWith(mockUser);
    });

    it('should return 400 when user ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await usersController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User ID is required',
      });
    });

    it('should return 404 when user is not found', async () => {
      mockRequest = {
        params: { id: '999' },
      };

      mockedUsersService.getUserById.mockRejectedValue(
        new Error('User not found')
      );

      await usersController.get(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User not found',
      });
    });
  });

  describe('create', () => {
    it('should create user successfully', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
      };

      const mockUser = {
        id: '1',
        email: 'newuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      mockRequest = {
        body: userData,
      };

      // Mock validation success
      createUserSchema.validate.mockReturnValue({
        error: null,
        value: userData,
      });

      mockedUsersService.createNewUser.mockResolvedValue(mockUser);

      await usersController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.CREATED);
      expect(mockResponse.json).toHaveBeenCalledWith(mockUser);
    });

    it('should return 400 when validation fails', async () => {
      const invalidUserData = {
        email: 'invalid-email',
        password: '123', // Too short
        firstName: '', // Invalid: empty firstName
        lastName: 'Doe',
      };

      mockRequest = {
        body: invalidUserData,
      };

      // Mock validation failure
      createUserSchema.validate.mockReturnValue({
        error: {
          details: [{ message: 'Validation error' }],
        },
        value: null,
      });

      await usersController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Validation error',
      });
    });

    it('should return 400 when service throws error', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
      };

      mockRequest = {
        body: userData,
      };

      // Mock validation success
      createUserSchema.validate.mockReturnValue({
        error: null,
        value: userData,
      });

      mockedUsersService.createNewUser.mockRejectedValue(
        new Error('User already exists')
      );

      await usersController.create(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User already exists',
      });
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const updateData = {
        email: 'updated@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: UserRole.ADMIN,
        isActive: false,
      };

      const updatedUser = {
        id: '1',
        email: 'updated@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: UserRole.ADMIN,
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      mockRequest = {
        params: { id: '1' },
        body: updateData,
      };

      // Mock validation success
      updateUserSchema.validate.mockReturnValue({
        error: null,
        value: updateData,
      });

      mockedUsersService.updateUserById.mockResolvedValue(updatedUser);

      await usersController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(mockResponse.json).toHaveBeenCalledWith(updatedUser);
    });

    it('should return 400 when user ID is missing', async () => {
      mockRequest = {
        params: {},
        body: { firstName: 'Jane' },
      };

      await usersController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User ID is required',
      });
    });

    it('should return 400 when validation fails', async () => {
      const invalidUpdateData = {
        email: 'invalid-email',
        firstName: 'a'.repeat(101), // Too long
      };

      mockRequest = {
        params: { id: '1' },
        body: invalidUpdateData,
      };

      // Mock validation failure
      updateUserSchema.validate.mockReturnValue({
        error: {
          details: [{ message: 'Validation error' }],
        },
        value: null,
      });

      await usersController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Validation error',
      });
    });

    it('should return 400 when service throws error', async () => {
      const updateData = {
        firstName: 'Jane',
      };

      mockRequest = {
        params: { id: '1' },
        body: updateData,
      };

      // Mock validation success
      updateUserSchema.validate.mockReturnValue({
        error: null,
        value: updateData,
      });

      mockedUsersService.updateUserById.mockRejectedValue(
        new Error('User not found')
      );

      await usersController.update(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User not found',
      });
    });
  });

  describe('softDelete', () => {
    it('should soft delete user successfully', async () => {
      const mockResult = {
        success: true,
        message: 'User soft deleted successfully',
      };

      mockRequest = {
        params: { id: '1' },
      };

      mockedUsersService.softDeleteUserById.mockResolvedValue(mockResult);

      await usersController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(mockResponse.json).toHaveBeenCalledWith(mockResult);
    });

    it('should return 400 when user ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await usersController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User ID is required',
      });
    });

    it('should return 404 when user is not found', async () => {
      mockRequest = {
        params: { id: '999' },
      };

      mockedUsersService.softDeleteUserById.mockRejectedValue(
        new Error('User not found')
      );

      await usersController.softDelete(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User not found',
      });
    });
  });

  describe('restore', () => {
    it('should restore user successfully', async () => {
      const restoredUser = {
        id: '1',
        email: 'restored@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.CLIENT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      };

      mockRequest = {
        params: { id: '1' },
      };

      mockedUsersService.restoreDeletedUserById.mockResolvedValue(restoredUser);

      await usersController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
      expect(mockResponse.json).toHaveBeenCalledWith(restoredUser);
    });

    it('should return 400 when user ID is missing', async () => {
      mockRequest = {
        params: {},
      };

      await usersController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User ID is required',
      });
    });

    it('should return 400 when service throws error', async () => {
      mockRequest = {
        params: { id: '1' },
      };

      mockedUsersService.restoreDeletedUserById.mockRejectedValue(
        new Error('User not found')
      );

      await usersController.restore(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User not found',
      });
    });
  });
});
