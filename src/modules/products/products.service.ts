import { Request } from 'express';
import { Op } from 'sequelize';
import Product from '../../database/models/Product';
import { buildListOptions } from '../../utils/query';
import { formatProduct, formatProductList } from './products.formatter';
import { CreateProductInput, UpdateProductInput } from './products.validator';
import { AppError } from '../../utils/app-error';
import { MESSAGES } from '../../constants/messages';

export class ProductService {
  /**
   * Create a new product
   * @param data - Validated create payload
   * @returns Newly created product (formatted)
   */
  async createNewProduct(data: CreateProductInput) {
    const productData: any = {
      name: data.name,
      description: data.description,
      price: data.price,
      stock: data.stock || 0,
      isActive: data.isActive !== undefined ? data.isActive : true,
    };

    if (data.imageUrl !== undefined) {
      productData.imageUrl = data.imageUrl;
    }
    if (data.categoryId !== undefined) {
      productData.categoryId = data.categoryId;
    }

    const product = await Product.create(productData);
    return formatProduct(product);
  }

  /**
   * Get product by ID
   * @param id - Product UUID
   * @returns Product (formatted)
   * @throws Error when not found
   */
  async getProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    return formatProduct(product);
  }

  /**
   * Get product by name
   * @param name - Product name
   * @returns Product (formatted)
   * @throws Error when not found
   */
  async getProductByName(name: string) {
    const product = await Product.findOne({ where: { name } });
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    return formatProduct(product);
  }

  /**
   * List products with enhanced pagination and filters
   * @param req - Request with enhancedPagination and query filters
   * @returns Paginated list with data and pagination meta
   */
  async getAllProductsWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    // Build query options
    const allowedFilters = ['categoryId', 'isActive', 'price'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options = {
      ...queryOptions,
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
    };

    const { count, rows } = await Product.findAndCountAll(options);

    return {
      data: formatProductList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * List products by category with pagination
   * @param categoryId - Category UUID
   * @param req - Request with enhancedPagination
   * @returns Paginated list of products in category
   */
  async getProductsByCategory(categoryId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const options = {
      where: { categoryId, isActive: true },
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
    };

    const { count, rows } = await Product.findAndCountAll(options);

    return {
      data: formatProductList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * Search products by keyword across name and description
   * @param keyword - Search string
   * @param req - Request with enhancedPagination
   * @returns Paginated search results
   */
  async searchProductsByKeyword(keyword: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const options = {
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } },
        ],
        isActive: true,
      },
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
    };

    const { count, rows } = await Product.findAndCountAll(options);

    return {
      data: formatProductList(rows),
      pagination: {
        page: enhancedPagination.page,
        limit: enhancedPagination.limit,
        total: count,
        totalPages: Math.ceil(count / enhancedPagination.limit),
      },
    };
  }

  /**
   * Update product by ID
   * @param id - Product UUID
   * @param data - Partial update payload
   * @returns Updated product (formatted)
   */
  async updateProductById(id: string, data: UpdateProductInput) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    await product.update(data);
    return formatProduct(product);
  }

  /**
   * Update product stock by ID
   * @param id - Product UUID
   * @param newStock - New stock value (>= 0)
   * @returns Updated product (formatted)
   */
  async updateProductStockById(id: string, newStock: number) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    if (newStock < 0) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    await product.update({ stock: newStock });
    return formatProduct(product);
  }

  /**
   * Update product price by ID
   * @param id - Product UUID
   * @param newPrice - New price value (>= 0)
   * @returns Updated product (formatted)
   */
  async updateProductPriceById(id: string, newPrice: number) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    if (newPrice < 0) {
      throw new AppError(MESSAGES.INVALID_PRICE, 400);
    }

    await product.update({ price: newPrice });
    return formatProduct(product);
  }

  /**
   * Soft delete product by ID
   * @param id - Product UUID
   * @returns Delete confirmation message
   */
  async softDeleteProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    await product.destroy(); // This will set deletedAt due to paranoid: true
    return { message: MESSAGES.PRODUCT_DELETED };
  }

  /**
   * Restore a soft-deleted product
   * @param id - Product UUID
   * @returns Restored product (formatted)
   */
  async restoreDeletedProductById(id: string) {
    const product = await Product.findByPk(id, { paranoid: false });
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    if (!product.deletedAt) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    await product.restore();
    return formatProduct(product);
  }

  /**
   * Activate product by ID
   * @param id - Product UUID
   * @returns Updated product (formatted)
   */
  async activateProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    await product.update({ isActive: true });
    return formatProduct(product);
  }

  /**
   * Deactivate product by ID
   * @param id - Product UUID
   * @returns Updated product (formatted)
   */
  async deactivateProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new AppError(MESSAGES.PRODUCT_NOT_FOUND, 404);
    }

    await product.update({ isActive: false });
    return formatProduct(product);
  }

  /**
   * List low-stock products under a threshold
   * @param threshold - Stock threshold (default 10)
   * @returns Formatted list of low-stock products
   */
  async getLowStockProducts(threshold: number = 10) {
    const products = await Product.findAll({
      where: {
        stock: { [Op.lte]: threshold },
        isActive: true,
      },
      order: [['stock', 'ASC']],
    });

    return formatProductList(products);
  }
}

export default new ProductService();
