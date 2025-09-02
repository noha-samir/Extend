import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import categoryService from './categories.service';
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesSchema,
} from './categories.validator';
import { MESSAGES } from '../../constants/messages';

export class CategoryController {
  async create(req: Request, res: Response) {
    try {
      const { error, value: validatedData } = createCategorySchema.validate(
        req.body
      );
      if (error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          message: MESSAGES.VALIDATION_ERROR,
          errors: error.details.map(detail => detail.message),
        });
      }

      const category = await categoryService.createNewCategory(validatedData);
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

  async get(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category ID is required' });
      }

      const category = await categoryService.getCategoryById(id);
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

  async getBySlug(req: Request, res: Response) {
    try {
      const { slug } = req.params;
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

  async list(req: Request, res: Response) {
    try {
      // Validate query parameters
      const { error, value: validatedQuery } = listCategoriesSchema.validate(
        req.query
      );
      if (error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          message: MESSAGES.VALIDATION_ERROR,
          errors: error.details.map(detail => detail.message),
        });
      }

      // Update request query with validated data
      req.query = validatedQuery;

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

  async listActive(req: Request, res: Response) {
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

  async search(req: Request, res: Response) {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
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

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Category ID is required' });
      }

      const { error, value: validatedData } = updateCategorySchema.validate(
        req.body
      );
      if (error) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          message: MESSAGES.VALIDATION_ERROR,
          errors: error.details.map(detail => detail.message),
        });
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

  async softDelete(req: Request, res: Response) {
    try {
      const { id } = req.params;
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

  async restore(req: Request, res: Response) {
    try {
      const { id } = req.params;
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
