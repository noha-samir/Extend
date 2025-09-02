import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MESSAGES } from '../../constants/messages';
import { createUserSchema } from '../users/users.validator';
import userService from '../users/users.service';

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: 'Email and password are required',
        });
      }

      // Find user by email
      const user = await userService.findByEmail(email);
      if (!user) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.INVALID_CREDENTIALS,
          error: 'Invalid email or password',
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.ACCESS_DENIED,
          error: 'Account is deactivated',
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.INVALID_CREDENTIALS,
          error: 'Invalid email or password',
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          sub: user.id,
          role: user.role,
          email: user.email,
        },
        process.env.JWT_SECRET!,
        { expiresIn: Number(process.env.JWT_EXPIRES_IN!) }
      );

      // Remove password from response
      const userWithoutPassword = { ...user };
      delete (userWithoutPassword as any).password;

      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.LOGIN_SUCCESSFUL,
        data: {
          token,
          user: userWithoutPassword,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        error: 'Login failed',
      });
    }
  }

  async register(req: Request, res: Response) {
    try {
      // Validate input
      const { error, value: validatedData } = createUserSchema.validate(
        req.body
      );
      if (error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: error.details[0]?.message || 'Validation error',
        });
      }

      // Check if user already exists
      const existingUser = await userService.findByEmail(validatedData.email);
      if (existingUser) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.USER_ALREADY_EXISTS,
          error: 'User with this email already exists',
        });
      }

      // Create user (defaults to client role)
      const userData = {
        ...validatedData,
        role: validatedData.role || 'client',
        isActive: true,
      };

      const user = await userService.createNewUser(userData);

      // Remove password from response
      const userWithoutPassword = { ...user };
      delete (userWithoutPassword as any).password;

      return res.status(StatusCodes.CREATED).json({
        success: true,
        message: MESSAGES.USER_CREATED,
        data: userWithoutPassword,
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        error: 'Registration failed',
      });
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED,
          error: 'User not authenticated',
        });
      }

      const user = await userService.findById(userId);
      if (!user) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: MESSAGES.USER_NOT_FOUND,
          error: 'User not found',
        });
      }

      // Remove password from response
      const userWithoutPassword = { ...user };
      delete (userWithoutPassword as any).password;

      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.USER_RETRIEVED,
        data: userWithoutPassword,
      });
    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        error: 'Failed to retrieve profile',
      });
    }
  }

  async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED,
          error: 'User not authenticated',
        });
      }

      const { firstName, lastName, email, password } = req.body;

      // Validate input
      if (!firstName && !lastName && !email && !password) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: 'At least one field must be provided',
        });
      }

      // Check if email is being updated and if it already exists
      if (email) {
        const existingUser = await userService.findByEmail(email);
        if (existingUser && existingUser.id !== userId) {
          return res.status(StatusCodes.BAD_REQUEST).json({
            success: false,
            message: MESSAGES.USER_ALREADY_EXISTS,
            error: 'Email already in use',
          });
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (email) updateData.email = email;
      if (password) {
        updateData.password = await bcrypt.hash(password, 12);
      }

      // Update user
      const updatedUser = await userService.updateUser(userId, updateData);

      // Remove password from response
      const userWithoutPassword = { ...updatedUser };
      delete (userWithoutPassword as any).password;

      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.USER_UPDATED,
        data: userWithoutPassword,
      });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        error: 'Failed to update profile',
      });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      // In a real implementation, you might want to blacklist the token
      // For now, we'll just return a success message
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.LOGOUT_SUCCESSFUL,
      });
    } catch (error) {
      console.error('Logout error:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        error: 'Logout failed',
      });
    }
  }

  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: 'Refresh token is required',
        });
      }

      // In a real implementation, you would validate the refresh token
      // and generate a new access token
      // For now, we'll just return a success message
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.TOKEN_REFRESHED,
        data: {
          token: 'new-access-token',
        },
      });
    } catch (error) {
      console.error('Refresh token error:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: MESSAGES.SERVER_ERROR,
        error: 'Token refresh failed',
      });
    }
  }
}

export default new AuthController();
