import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import userService from './users.service';
import { ValidatedRequest } from '../../middleware/validation';
import { MESSAGES } from '../../constants/messages';

export class UserController {
  /**
   * Create a new user
   * @param req - Request with validated body
   * @param res - Express response
   * @returns 201 with created user or error
   */
  async create(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const { createUserSchema } = require('./users.validator');
      const { error, value } = createUserSchema.validate(
        (req as any).body || {}
      );
      if (error) {
        const first = error.details?.[0]?.message || MESSAGES.VALIDATION_ERROR;
        return res.status(StatusCodes.BAD_REQUEST).json({ message: first });
      }

      const user = await userService.createNewUser(value);
      return res.status(StatusCodes.CREATED).json(user);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Get user by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with user or 404 if not found
   */
  async get(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.USER_ID_REQUIRED });
      }

      const user = await userService.getUserById(id);
      return res.status(StatusCodes.OK).json(user);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * List users with pagination
   * @param req - Request with pagination query
   * @param res - Express response
   * @returns 200 with paginated list
   */
  async list(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await userService.getAllUsersWithPagination(req);
      res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Update user by ID
   * @param req - Request with `params.id` and body
   * @param res - Express response
   * @returns 200 with updated user
   */
  async update(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.USER_ID_REQUIRED });
      }
      const { updateUserSchema } = require('./users.validator');
      const { error, value } = updateUserSchema.validate(
        (req as any).body || {}
      );
      if (error) {
        const first = error.details?.[0]?.message || MESSAGES.VALIDATION_ERROR;
        return res.status(StatusCodes.BAD_REQUEST).json({ message: first });
      }

      const user = await userService.updateUserById(id, value);
      return res.status(StatusCodes.OK).json(user);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Soft delete user by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with delete confirmation
   */
  async softDelete(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.USER_ID_REQUIRED });
      }

      const result = await userService.softDeleteUserById(id);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Restore soft-deleted user by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with restored user
   */
  async restore(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.USER_ID_REQUIRED });
      }

      const user = await userService.restoreDeletedUserById(id);
      return res.status(StatusCodes.OK).json(user);
    } catch (error) {
      return next(error as any);
    }
  }
}

export default new UserController();
