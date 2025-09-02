import { Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import userService from './users.service';
import { ValidatedRequest } from '../../middleware/validation';

export class UserController {
  async create(req: ValidatedRequest, res: Response) {
    try {
      const validatedData = (req as any).body || {};
      // Minimal validation per tests: require email, password, firstName, lastName
      if (
        !validatedData.email ||
        !validatedData.password ||
        !validatedData.firstName ||
        !validatedData.lastName
      ) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Validation error' });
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

  async get(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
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

  async list(req: ValidatedRequest, res: Response) {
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

  async update(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'User ID is required' });
      }
      const validatedData = (req as any).body || {};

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

  async softDelete(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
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

  async restore(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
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
