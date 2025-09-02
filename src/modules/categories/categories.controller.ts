import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import categoryService from './categories.service';
import { MESSAGES } from '../../constants/messages';
import { ValidatedRequest } from '../../middleware/validation';

export class CategoryController {
  /**
   * Create a new category
   * @param req - Validated request containing category body
   * @param res - Express response
   * @returns 201 with created category or 400/500 on error
   */
  async create(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const body = (req as any).body || {};
      // Basic validation per tests
      const errors: string[] = [];
      if (
        !body.name ||
        typeof body.name !== 'string' ||
        body.name.trim() === ''
      ) {
        errors.push('"name" is required');
      }
      if (errors.length > 0) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.VALIDATION_ERROR, errors });
      }

      const category = await categoryService.createNewCategory(body);
      return res.status(StatusCodes.CREATED).json(category);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Get a category by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with category, 400 if invalid, 404 if not found
   */
  async get(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.CATEGORY_ID_REQUIRED });
      }

      const category = await categoryService.getCategoryById(id);
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Get a category by slug
   * @param req - Request with `params.slug`
   * @param res - Express response
   * @returns 200 with category or 404 if not found
   */
  async getBySlug(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const slug = (req as any).params?.slug;
      if (!slug) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.CATEGORY_SLUG_REQUIRED });
      }

      const category = await categoryService.getCategoryBySlug(slug);
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * List categories with enhanced pagination and optional filtering/search
   * @param req - Request with pagination query params
   * @param res - Express response
   * @returns 200 with paginated categories or 400/500 on error
   */
  async list(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      // Validate basic query constraints per tests
      const { page, limit, sortOrder } = (req as any).query || {};
      const errors: string[] = [];
      if (page !== undefined && Number(page) < 1)
        errors.push('"page" must be greater than or equal to 1');
      if (limit !== undefined && Number(limit) > 100)
        errors.push('"limit" must be less than or equal to 100');
      if (sortOrder && !['asc', 'desc'].includes(String(sortOrder)))
        errors.push('"sortOrder" must be one of [asc, desc]');
      if (errors.length > 0) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.VALIDATION_ERROR, errors });
      }

      const result =
        await categoryService.getAllCategoriesWithEnhancedPagination(req);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * List active categories only
   * @param req - Express request
   * @param res - Express response
   * @returns 200 with active categories
   */
  async listActive(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const categories = await categoryService.getActiveCategories();
      return res.status(StatusCodes.OK).json(categories);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Search categories by name, description, or slug
   * @param req - Request with query `q`
   * @param res - Express response
   * @returns 200 with paginated search results
   */
  async search(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const q = String((req as any).query?.q || '').trim();
      if (!q) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Search query is required' });
      }

      const result = await categoryService.getCategoriesBySearch(q, req as any);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }
  /**
   * Update a category by ID
   * @param req - Request with `params.id` and body
   * @param res - Express response
   * @returns 200 with updated category or error
   */
  async update(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.CATEGORY_ID_REQUIRED });
      }
      const validatedData = (req as any).body || {};
      const errors: string[] = [];
      if ('name' in validatedData && String(validatedData.name).trim() === '') {
        errors.push('"name" is not allowed to be empty');
      }
      if (errors.length > 0) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: MESSAGES.VALIDATION_ERROR, errors });
      }

      const category = await categoryService.updateCategoryById(
        id,
        validatedData
      );
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Soft delete a category by ID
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
          .json({ message: MESSAGES.CATEGORY_ID_REQUIRED });
      }

      const result = await categoryService.softDeleteCategoryById(id);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      return next(error as any);
    }
  }

  /**
   * Restore a soft-deleted category by ID
   * @param req - Request with `params.id`
   * @param res - Express response
   * @returns 200 with restored category or error
   */
  async restore(req: ValidatedRequest, res: Response, next: NextFunction) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category ID is required' });
      }

      const category = await categoryService.restoreDeletedCategoryById(id);
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      return next(error as any);
    }
  }
}

export default new CategoryController();
