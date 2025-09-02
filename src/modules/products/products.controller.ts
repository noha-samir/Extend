import { Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import productService from './products.service';
import { MESSAGES } from '../../constants/messages';
import { ValidatedRequest } from '../../middleware/validation';

export class ProductController {
  async list(req: ValidatedRequest, res: Response) {
    try {
      const result = await productService.getAllProductsWithPagination(req);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCTS_RETRIEVED,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: error.message,
        });
      } else {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: MESSAGES.SERVER_ERROR,
          error: 'Failed to retrieve products',
        });
      }
    }
  }

  async listAll(req: ValidatedRequest, res: Response) {
    try {
      const result = await productService.getAllProductsWithPagination(req);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCTS_RETRIEVED,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: error.message,
        });
      } else {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: MESSAGES.SERVER_ERROR,
          error: 'Failed to retrieve products',
        });
      }
    }
  }

  async get(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: 'Product ID is required',
        });
      }

      const product = await productService.getProductById(id);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCT_RETRIEVED,
        data: product,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Product not found') {
          return res.status(StatusCodes.NOT_FOUND).json({
            success: false,
            message: MESSAGES.PRODUCT_NOT_FOUND,
            error: error.message,
          });
        }
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: error.message,
        });
      } else {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: MESSAGES.SERVER_ERROR,
          error: 'Failed to retrieve product',
        });
      }
    }
  }

  async create(req: ValidatedRequest, res: Response) {
    try {
      const validatedData = (req as any).body || {};
      // Minimal validation: require name and price
      if (!validatedData.name || typeof validatedData.price === 'undefined') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: 'Validation error',
        });
      }

      const product = await productService.createNewProduct(validatedData);
      return res.status(StatusCodes.CREATED).json({
        success: true,
        message: MESSAGES.PRODUCT_CREATED,
        data: product,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: error.message,
        });
      } else {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: MESSAGES.SERVER_ERROR,
          error: 'Failed to create product',
        });
      }
    }
  }

  async update(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: 'Product ID is required',
        });
      }
      const validatedData = (req as any).body || {};

      const product = await productService.updateProductById(id, validatedData);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCT_UPDATED,
        data: product,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Product not found') {
          return res.status(StatusCodes.NOT_FOUND).json({
            success: false,
            message: MESSAGES.PRODUCT_NOT_FOUND,
            error: error.message,
          });
        }
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: error.message,
        });
      } else {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: MESSAGES.SERVER_ERROR,
          error: 'Failed to update product',
        });
      }
    }
  }

  async delete(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: 'Product ID is required',
        });
      }

      await productService.softDeleteProductById(id);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCT_DELETED,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Product not found') {
          return res.status(StatusCodes.NOT_FOUND).json({
            success: false,
            message: MESSAGES.PRODUCT_NOT_FOUND,
            error: error.message,
          });
        }
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: error.message,
        });
      } else {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: MESSAGES.SERVER_ERROR,
          error: 'Failed to delete product',
        });
      }
    }
  }
}

export default new ProductController();
