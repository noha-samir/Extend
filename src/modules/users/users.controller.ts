import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import userService from './users.service';
import { createUserSchema, updateUserSchema } from './users.validator';

export class UserController {
  async create(req: Request, res: Response) {
    try {
      const { error, value: validatedData } = createUserSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }

      const user = await userService.createNewUser(validatedData);
      return res.status(StatusCodes.CREATED).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'User ID is required' });
      }

      const user = await userService.getUserById(id);
      return res.status(StatusCodes.OK).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async list(req: Request, res: Response) {
    try {
      const result = await userService.getAllUsersWithPagination(req);
      res.status(StatusCodes.OK).json(result);
    } catch (error) {
      if (error instanceof Error) {
        res.status(StatusCodes.BAD_REQUEST).json({ message: error.message });
      } else {
        res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'User ID is required' });
      }
      const { error, value: validatedData } = updateUserSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }

      const user = await userService.updateUserById(id, validatedData);
      return res.status(StatusCodes.OK).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async softDelete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'User ID is required' });
      }

      const result = await userService.softDeleteUserById(id);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async restore(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'User ID is required' });
      }

      const user = await userService.restoreDeletedUserById(id);
      return res.status(StatusCodes.OK).json(user);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }
}

export default new UserController();
