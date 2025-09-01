import { Request } from 'express';
import Product from '../../database/models/Product';
import { buildListOptions } from '../../utils/query';
import { formatProduct, formatProductList } from './products.formatter';
import { CreateProductInput, UpdateProductInput } from './products.validator';

export class ProductService {
  async createProduct(data: CreateProductInput) {
    const productData: any = {
      name: data.name,
      description: data.description,
      price: data.price,
      stock: data.stock,
      isActive: data.isActive,
    };

    if (data.imageUrl !== undefined) {
      productData.imageUrl = data.imageUrl;
    }
    if (data.category !== undefined) {
      productData.category = data.category;
    }

    const product = await Product.create(productData);

    return formatProduct(product);
  }

  async getProduct(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    return formatProduct(product);
  }

  async listProducts(req: Request) {
    const { pagination } = req;
    if (!pagination) {
      throw new Error('Pagination not available');
    }

    // Build query options
    const allowedFilters = ['category', 'isActive'];
    const queryOptions = buildListOptions(req.query, allowedFilters);

    // Add pagination
    const options = {
      ...queryOptions,
      limit: pagination.limit,
      offset: pagination.offset,
    };

    const { count, rows } = await Product.findAndCountAll(options);

    return {
      data: formatProductList(rows),
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: count,
        totalPages: Math.ceil(count / pagination.limit),
      },
    };
  }

  async updateProduct(id: string, data: UpdateProductInput) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.price !== undefined) updateData.price = data.price;
    if (data.stock !== undefined) updateData.stock = data.stock;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    await product.update(updateData);
    return formatProduct(product);
  }

  async softDeleteProduct(id: string) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new Error('Product not found');
    }

    await product.destroy(); // This will set deletedAt due to paranoid: true
    return { message: 'Product deleted successfully' };
  }

  async restoreProduct(id: string) {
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
}

export default new ProductService();
