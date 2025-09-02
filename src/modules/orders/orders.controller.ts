import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import orderService from './orders.service';
import {
  createOrderClientSchema,
  updateOrderClientSchema,
  createOrderAdminSchema,
  updateOrderAdminSchema,
} from './orders.validator';

export class OrderController {
  async create(req: Request, res: Response) {
    try {
      const { error, value: validatedData } = createOrderClientSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'User not authenticated' });
      }
      const userId = req.user.id;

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

  async createAdmin(req: Request, res: Response) {
    try {
      const { error, value: validatedData } = createOrderAdminSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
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

  async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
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

  async getAdmin(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Order ID is required' });
      }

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

  async list(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: 'User not authenticated' });
      }
      const userId = req.user.id;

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

  async listAdmin(req: Request, res: Response) {
    try {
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

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Order ID is required' });
      }
      const { error, value: validatedData } = updateOrderClientSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }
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

  async updateAdmin(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Order ID is required' });
      }
      const { error, value: validatedData } = updateOrderAdminSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }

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

  async softDelete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Order ID is required' });
      }

      const result = await orderService.softDeleteOrderById(id);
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
