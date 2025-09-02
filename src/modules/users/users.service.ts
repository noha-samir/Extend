import { Request } from 'express';
import bcrypt from 'bcryptjs';
import User, { UserRole } from '../../database/models/User';
import { buildListOptions } from '../../utils/query';
import { formatUser, formatUserList } from './users.formatter';
import { CreateUserInput, UpdateUserInput } from './users.validator';

export class UserService {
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

  async getUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    return formatUser(user);
  }

  async getUserByEmail(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }

    return formatUser(user);
  }

  async getAllUsersWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    // Build query options
    const allowedFilters = ['role', 'isActive'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options = {
      ...queryOptions,
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
    };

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

  async updateUserById(id: string, data: UpdateUserInput) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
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

  async softDeleteUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    await user.destroy(); // This will set deletedAt due to paranoid: true
    return { message: 'User deleted successfully' };
  }

  async restoreDeletedUserById(id: string) {
    const user = await User.findByPk(id, { paranoid: false });
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.deletedAt) {
      throw new Error('User is not deleted');
    }

    await user.restore();
    return formatUser(user);
  }

  async activateUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ isActive: true });
    return formatUser(user);
  }

  async deactivateUserById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ isActive: false });
    return formatUser(user);
  }

  async changeUserRoleById(id: string, newRole: UserRole) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ role: newRole });
    return formatUser(user);
  }

  // Add missing methods for auth controller
  async findByEmail(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async findById(id: string) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async updateUser(id: string, data: UpdateUserInput) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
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
