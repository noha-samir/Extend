import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import orderService from './orders.service';
import { ValidatedRequest } from '../../middleware/validation';
import { MESSAGES } from '../../constants/messages';

export class OrderController {
  /**
   * Create a new order for the authenticated user
   * @param req - Request with user context and order body
   * @param res - Express response
   * @returns 201 with created order or error
   */
  async create(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: MESSAGES.USER_NOT_AUTHENTICATED });
      }
      const userId = req.user.id;
      const validatedData = (req as any).body || {};
      if (
        typeof validatedData.totalAmount === 'undefined' ||
        typeof validatedData.currency === 'undefined'
      ) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.VALIDATION_ERROR });
      }

      const order = await orderService.createNewOrder(validatedData, userId);
      return res.status(StatusCodes.CREATED).json(order);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Create an order as admin
   * @param req - Request with order body
   * @param res - Express response
   * @returns 201 with created order
   */
  async createAdmin(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = (req as any).body || {};
      if (
        typeof validatedData.totalAmount === 'undefined' ||
        typeof validatedData.currency === 'undefined'
      ) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.VALIDATION_ERROR });
      }

      const order = await orderService.createNewOrder(validatedData, 'admin');
      return res.status(StatusCodes.CREATED).json(order);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Get order by ID (user scope)
   * @param req - Request with `params.id` and user context
   * @param res - Express response
   * @returns 200 with order or 404 if not found
   */
  async get(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.ORDER_ID_REQUIRED });
      }
      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: MESSAGES.USER_NOT_AUTHENTICATED });
      }
      const userId = req.user.id;

      const order = await orderService.getOrderById(id);
      return res.status(StatusCodes.OK).json(order);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Get order by ID (admin)
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with order or error
   */
  async getAdmin(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.ORDER_ID_REQUIRED });
      }

      const order = await orderService.getOrderById(id);
      return res.status(StatusCodes.OK).json(order);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * List authenticated user's orders with pagination
   * @param req - Request with user context and pagination query
   * @param res - Express response
   * @returns 200 with paginated orders
   */
  async list(req: ValidatedRequest, res: Response, next: NextFunction) {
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
      return next(error as any);
    }
  }

  /**
   * List all orders with pagination (admin)
   * @param req - Request with pagination query
   * @param res - Express response
   * @returns 200 with paginated orders
   */
  async listAdmin(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      // validatedQuery is validated and attached by middleware; not needed here

      const result = await orderService.getAllOrdersWithPagination(req);
      res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Update order by ID (user scope)
   * @param req - Request with `params.id`, body, and user context
   * @param res - Express response
   * @returns 200 with updated order or error
   */
  async update(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.ORDER_ID_REQUIRED });
      }
      const validatedData = (req as any).body || {};

      if (!req.user) {
        return res
          .status(StatusCodes.UNAUTHORIZED)
          .json({ message: MESSAGES.USER_NOT_AUTHENTICATED });
      }
      const userId = req.user.id;

      const order = await orderService.updateOrderById(id, validatedData);
      return res.status(StatusCodes.OK).json(order);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Update order by ID (admin)
   * @param req - Request with `params.id` and body
   * @param res - Express response
   * @returns 200 with updated order
   */
  async updateAdmin(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.ORDER_ID_REQUIRED });
      }
      const validatedData = (req as any).body || {};

      const order = await orderService.updateOrderById(id, validatedData);
      return res.status(StatusCodes.OK).json(order);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Soft delete order by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with delete confirmation or error
   */
  async softDelete(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.ORDER_ID_REQUIRED });
      }

      const result = await orderService.softDeleteOrderById(id);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Restore a soft-deleted order by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with restored order
   */
  async restore(req: ValidatedRequest, res: Response, next: NextFunction) {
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
      return next(error as any);
    }
  }
}

export default new OrderController();
