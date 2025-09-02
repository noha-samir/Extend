import { Request } from 'express';
import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import User, { UserRole } from '../../database/models/User';
import { buildListOptions } from '../../utils/query';
import { formatUser, formatUserList } from './users.formatter';
import { CreateUserInput, UpdateUserInput } from './users.validator';
import { AppError } from '../../utils/app-error';
import { MESSAGES } from '../../constants/messages';

export class UserService {
  /**
   * Create a new user with hashed password
   * @param data - Validated create payload
   * @returns Newly created user (formatted)
   */
  async createNewUser(data: CreateUserInput) {
    const hashedPassword = await bcrypt.hash(data.password, 12);

    const userData: any = {
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as UserRole,
      isActive: data.isActive,
    };

    const user = await User.create(userData);

    return formatUser(user);
  }

  /**
   * Get user by ID
   * @param id - User UUID
   * @returns User (formatted)
   * @throws Error when not found
   */
  async getUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    return formatUser(user);
  }

  /**
   * Get user by email
   * @param email - User email
   * @returns User (formatted)
   * @throws Error when not found
   */
  async getUserByEmail(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    return formatUser(user);
  }

  /**
   * List users with enhanced pagination and filters
   * @param req - Request with enhancedPagination and query filters
   * @returns Paginated list with data and pagination meta
   */
  async getAllUsersWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    // Build query options
    const allowedFilters = ['role', 'isActive'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options: any = {
      ...queryOptions,
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
    };

    // Apply MySQL-compatible text search over common user fields if q is provided
    if (req.query.q) {
      const q = `%${String(req.query.q)}%`;
      options.where = {
        ...(options.where || {}),
        [Op.or]: [
          { firstName: { [Op.like]: q } },
          { lastName: { [Op.like]: q } },
          { email: { [Op.like]: q } },
        ],
      };
    }

    const { count, rows } = await User.findAndCountAll(options);

    return {
      data: formatUserList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * Update user by ID
   * @param id - User UUID
   * @param data - Partial update payload
   * @returns Updated user (formatted)
   */
  async updateUserById(id: string, data: UpdateUserInput) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    const updateData: any = {};
    if (data.email !== undefined) updateData.email = data.email;
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.password !== undefined) {
      updateData.password = await bcrypt.hash(data.password, 12);
    }

    await user.update(updateData);
    return formatUser(user);
  }

  /**
   * Soft delete user by ID
   * @param id - User UUID
   * @returns Delete confirmation message
   */
  async softDeleteUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    await user.destroy(); // This will set deletedAt due to paranoid: true
    return { message: MESSAGES.USER_DELETED };
  }

  /**
   * Restore a soft-deleted user
   * @param id - User UUID
   * @returns Restored user (formatted)
   */
  async restoreDeletedUserById(id: string) {
    const user = await User.findByPk(id, { paranoid: false });
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    if (!user.deletedAt) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    await user.restore();
    return formatUser(user);
  }

  /**
   * Activate user by ID
   * @param id - User UUID
   * @returns Updated user (formatted)
   */
  async activateUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    await user.update({ isActive: true });
    return formatUser(user);
  }

  /**
   * Deactivate user by ID
   * @param id - User UUID
   * @returns Updated user (formatted)
   */
  async deactivateUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    await user.update({ isActive: false });
    return formatUser(user);
  }

  /**
   * Change user role by ID
   * @param id - User UUID
   * @param newRole - Target role
   * @returns Updated user (formatted)
   */
  async changeUserRoleById(id: string, newRole: UserRole) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    await user.update({ role: newRole });
    return formatUser(user);
  }

  // Add missing methods for auth controller
  /**
   * Find user by email (raw model)
   * @param email - User email
   * @returns User model instance
   */
  async findByEmail(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }
    return user;
  }

  /**
   * Check if user exists by email (for registration)
   * @param email - User email
   * @returns User model instance or null
   */
  async checkUserExistsByEmail(email: string) {
    const user = await User.findOne({ where: { email } });
    return user; // Returns null if not found, user object if found
  }

  /**
   * Find user by ID (raw model)
   * @param id - User UUID
   * @returns User model instance
   */
  async findById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }
    return user;
  }

  /**
   * Update user model (raw)
   * @param id - User UUID
   * @param data - Partial update payload
   * @returns Updated user model instance
   */
  async updateUser(id: string, data: UpdateUserInput) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new AppError(MESSAGES.USER_NOT_FOUND, 404);
    }

    const updateData: any = {};
    if (data.email !== undefined) updateData.email = data.email;
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.password !== undefined) {
      updateData.password = await bcrypt.hash(data.password, 12);
    }

    await user.update(updateData);
    return user;
  }
}

export default new UserService();
