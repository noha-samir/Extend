import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import productService from './products.service';
import { createProductSchema, updateProductSchema } from './products.validator';
import { MESSAGES } from '../../constants/messages';

export class ProductController {
  async list(req: Request, res: Response) {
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

  async listAll(req: Request, res: Response) {
    try {
      // For admin endpoint, we'll need to modify the service to handle inactive products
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

  async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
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

  async create(req: Request, res: Response) {
    try {
      const { error, value: validatedData } = createProductSchema.validate(
        req.body
      );
      if (error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: error.details[0]?.message || 'Validation error',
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

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: 'Product ID is required',
        });
      }

      const { error, value: validatedData } = updateProductSchema.validate(
        req.body
      );
      if (error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: error.details[0]?.message || 'Validation error',
        });
      }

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

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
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
