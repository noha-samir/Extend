import { Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import categoryService from './categories.service';
import { MESSAGES } from '../../constants/messages';
import { ValidatedRequest } from '../../middleware/validation';

export class CategoryController {
  async create(req: ValidatedRequest, res: Response) {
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
          .json({ message: 'Validation error', errors });
      }

      const category = await categoryService.createNewCategory(body);
      return res.status(StatusCodes.CREATED).json(category);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async get(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category ID is required' });
      }

      const category = await categoryService.getCategoryById(id);
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      if (error instanceof Error) {
        const status =
          error.message === 'Category not found'
            ? StatusCodes.NOT_FOUND
            : StatusCodes.BAD_REQUEST;
        return res.status(status).json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async getBySlug(req: ValidatedRequest, res: Response) {
    try {
      const slug = (req as any).params?.slug;
      if (!slug) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category slug is required' });
      }

      const category = await categoryService.getCategoryBySlug(slug);
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async list(req: ValidatedRequest, res: Response) {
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
          .json({ message: 'Validation error', errors });
      }

      const result =
        await categoryService.getAllCategoriesWithEnhancedPagination(req);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async listActive(req: ValidatedRequest, res: Response) {
    try {
      const categories = await categoryService.getActiveCategories();
      return res.status(StatusCodes.OK).json(categories);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async search(req: ValidatedRequest, res: Response) {
    try {
      const { q } = (req as any).query || {};
      if (!q || String(q).trim() === '') {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Search query is required' });
      }

      const result = await categoryService.getCategoriesBySearch(q, req);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async update(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category ID is required' });
      }
      const validatedData = (req as any).body || {};
      const errors: string[] = [];
      if ('name' in validatedData && String(validatedData.name).trim() === '') {
        errors.push('"name" is not allowed to be empty');
      }
      if (errors.length > 0) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Validation error', errors });
      }

      const category = await categoryService.updateCategoryById(
        id,
        validatedData
      );
      return res.status(StatusCodes.OK).json(category);
    } catch (error) {
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async softDelete(req: ValidatedRequest, res: Response) {
    try {
      const id = (req as any).params?.id;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category ID is required' });
      }

      const result = await categoryService.softDeleteCategoryById(id);
      return res.status(StatusCodes.OK).json(result);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Category not found') {
          return res
            .status(StatusCodes.NOT_FOUND)
            .json({ message: error.message });
        }
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }

  async restore(req: ValidatedRequest, res: Response) {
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
      if (error instanceof Error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.message });
      } else {
        return res
          .status(StatusCodes.INTERNAL_SERVER_ERROR)
          .json({ message: MESSAGES.SERVER_ERROR });
      }
    }
  }
}

export default new CategoryController();
