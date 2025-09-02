import { Request } from 'express';
import { Op } from 'sequelize';
import Product from '../../database/models/Product';
import { buildListOptions } from '../../utils/query';
import { formatProduct, formatProductList } from './products.formatter';
import { CreateProductInput, UpdateProductInput } from './products.validator';

export class ProductService {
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

  async getProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    return formatProduct(product);
  }

  async getProductByName(name: string) {
    const product = await Product.findOne({ where: { name } });
    if (!product) {
      throw new Error('Product not found');
    }

    return formatProduct(product);
  }

  async getAllProductsWithPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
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

  async getProductsByCategory(categoryId: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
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

  async searchProductsByKeyword(keyword: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    const options = {
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${keyword}%` } },
          { description: { [Op.iLike]: `%${keyword}%` } },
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

  async updateProductById(id: string, data: UpdateProductInput) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    await product.update(data);
    return formatProduct(product);
  }

  async updateProductStockById(id: string, newStock: number) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    if (newStock < 0) {
      throw new Error('Stock cannot be negative');
    }

    await product.update({ stock: newStock });
    return formatProduct(product);
  }

  async updateProductPriceById(id: string, newPrice: number) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    if (newPrice < 0) {
      throw new Error('Price cannot be negative');
    }

    await product.update({ price: newPrice });
    return formatProduct(product);
  }

  async softDeleteProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    await product.destroy(); // This will set deletedAt due to paranoid: true
    return { message: 'Product deleted successfully' };
  }

  async restoreDeletedProductById(id: string) {
    const product = await Product.findByPk(id, { paranoid: false });
    if (!product) {
      throw new Error('Product not found');
    }

    if (!product.deletedAt) {
      throw new Error('Product is not deleted');
    }

    await product.restore();
    return formatProduct(product);
  }

  async activateProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    await product.update({ isActive: true });
    return formatProduct(product);
  }

  async deactivateProductById(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    await product.update({ isActive: false });
    return formatProduct(product);
  }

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
