import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import productService from './products.service';
import { MESSAGES } from '../../constants/messages';
import { ValidatedRequest } from '../../middleware/validation';

export class ProductController {
  /**
   * List products with pagination and filters
   * @param req - Request with pagination/filter query
   * @param res - Express response
   * @returns 200 with paginated products or error
   */
  async list(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.getAllProductsWithPagination(req);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCTS_RETRIEVED,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * List all products (alias of list)
   * @param req - Request with pagination/filter query
   * @param res - Express response
   * @returns 200 with paginated products
   */
  async listAll(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.getAllProductsWithPagination(req);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCTS_RETRIEVED,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Get product by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with product, 404 if not found
   */
  async get(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: MESSAGES.PRODUCT_ID_REQUIRED,
        });
      }

      const product = await productService.getProductById(id);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCT_RETRIEVED,
        data: product,
      });
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Create a new product
   * @param req - Request with product body
   * @param res - Express response
   * @returns 201 with created product or error
   */
  async create(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = (req as any).body || {};
      // Minimal validation: require name and price
      if (!validatedData.name || typeof validatedData.price === 'undefined') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          error: MESSAGES.REQUIRED_FIELD,
        });
      }

      const product = await productService.createNewProduct(validatedData);
      return res.status(StatusCodes.CREATED).json({
        success: true,
        message: MESSAGES.PRODUCT_CREATED,
        data: product,
      });
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Update product by ID
   * @param req - Request with `params.id` and update body
   * @param res - Express response
   * @returns 200 with updated product or error
   */
  async update(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: MESSAGES.PRODUCT_ID_REQUIRED,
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
      return next(error as any);
    }
  }

  /**
   * Soft delete product by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 on success or error
   */
  async delete(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: MESSAGES.BAD_REQUEST,
          error: MESSAGES.PRODUCT_ID_REQUIRED,
        });
      }

      await productService.softDeleteProductById(id);
      return res.status(StatusCodes.OK).json({
        success: true,
        message: MESSAGES.PRODUCT_DELETED,
      });
    } catch (error) {
      return next(error as any);
    }
  }
}

export default new ProductController();
