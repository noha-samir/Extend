import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import productService from './products.service';
import { createProductSchema, updateProductSchema } from './products.validator';

export class ProductController {
  async create(req: Request, res: Response) {
    try {
      const { error, value: validatedData } = createProductSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }

      const product = await productService.createProduct(validatedData);
      return res.status(StatusCodes.CREATED).json(product);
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
          .json({ message: 'Product ID is required' });
      }

      const product = await productService.getProduct(id);
      return res.status(StatusCodes.OK).json(product);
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
      const result = await productService.listProducts(req);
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

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!id) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: 'Product ID is required' });
      }
      const { error, value: validatedData } = updateProductSchema.validate(
        req.body
      );
      if (error) {
        return res
          .status(StatusCodes.BAD_REQUEST)
          .json({ message: error.details[0]?.message || 'Validation error' });
      }

      const product = await productService.updateProduct(id, validatedData);
      return res.status(StatusCodes.OK).json(product);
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
          .json({ message: 'Product ID is required' });
      }

      const result = await productService.softDeleteProduct(id);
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
          .json({ message: 'Product ID is required' });
      }

      const product = await productService.restoreProduct(id);
      return res.status(StatusCodes.OK).json(product);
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

export default new ProductController();
