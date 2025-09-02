import { Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import orderService from './orders.service';
import { ValidatedRequest } from '../../middleware/validation';

export class OrderController {
  async create(req: ValidatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'User not authenticated' });
      }
      const userId = req.user.id;
      const validatedData = (req as any).body || {};
      if (
        typeof validatedData.totalAmount === 'undefined' ||
        typeof validatedData.currency === 'undefined'
      ) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Validation error' });
      }

      const order = await orderService.createNewOrder(validatedData, userId);
      return res.status(StatusCodes.CREATED).json(order);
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

  async createAdmin(req: ValidatedRequest, res: Response) {
    try {
      const validatedData = (req as any).body || {};
      if (
        typeof validatedData.totalAmount === 'undefined' ||
        typeof validatedData.currency === 'undefined'
      ) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Validation error' });
      }

      const order = await orderService.createNewOrder(validatedData, 'admin');
      return res.status(StatusCodes.CREATED).json(order);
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
          .json({ message: 'Order ID is required' });
      }
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'User not authenticated' });
      }
      const userId = req.user.id;

      const order = await orderService.getOrderById(id);
      return res.status(StatusCodes.OK).json(order);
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

  async getAdmin(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Order ID is required' });
      }

      const order = await orderService.getOrderById(id);
      return res.status(StatusCodes.OK).json(order);
    } catch (error) {
      if (error instanceof Error) {
        const status =
          error.message === 'Order not found'
            ? StatusCodes.NOT_FOUND
            : StatusCodes.BAD_REQUEST;
        return res.status(status).json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async list(req: ValidatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'User not authenticated' });
      }
      const userId = req.user.id;
      // validatedQuery is validated and attached by middleware; not needed here

      const result = await orderService.getOrdersByUserId(userId, req);
      return res.status(StatusCodes.OK).json(result);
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

  async listAdmin(req: ValidatedRequest, res: Response) {
    try {
      // validatedQuery is validated and attached by middleware; not needed here

      const result = await orderService.getAllOrdersWithPagination(req);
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
          .json({ message: 'Order ID is required' });
      }
      const validatedData = (req as any).body || {};

      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'User not authenticated' });
      }
      const userId = req.user.id;

      const order = await orderService.updateOrderById(id, validatedData);
      return res.status(StatusCodes.OK).json(order);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('deleted by admin')) {
          return res.status(StatusCodes.GONE).json({ message: error.message });
        } else {
          return res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: error.message });
        }
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: 'Internal server error' });
      }
    }
  }

  async updateAdmin(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Order ID is required' });
      }
      const validatedData = (req as any).body || {};

      const order = await orderService.updateOrderById(id, validatedData);
      return res.status(StatusCodes.OK).json(order);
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
          .json({ message: 'Order ID is required' });
      }

      const result = await orderService.softDeleteOrderById(id);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      if (error instanceof Error) {
        const status =
          error.message === 'Order not found'
            ? StatusCodes.NOT_FOUND
            : StatusCodes.BAD_REQUEST;
        return res.status(status).json({ message: error.message });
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
          .json({ message: 'Order ID is required' });
      }

      const order = await orderService.restoreDeletedOrderById(id);
      return res.status(StatusCodes.OK).json(order);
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

export default new OrderController();
