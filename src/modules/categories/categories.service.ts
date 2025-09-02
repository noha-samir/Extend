import { Request } from 'express';
import { Op } from 'sequelize';
import Category from '../../database/models/Category';
import {
  buildEnhancedListOptions,
  buildPaginationResponse,
} from '../../utils/enhanced-query';
import { formatCategory, formatCategoryList } from './categories.formatter';
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from './categories.validator';

export class CategoryService {
  async createNewCategory(data: CreateCategoryInput) {
    const categoryData: any = {
      name: data.name,
      description: data.description,
      slug: data.slug,
      icon: data.icon,
      isActive: data.isActive !== undefined ? data.isActive : true,
      sortOrder: data.sortOrder || 0,
    };

    const category = await Category.create(categoryData);
    return formatCategory(category);
  }

  async getCategoryById(id: string) {
    const category = await Category.findOne({
      where: { id, isActive: true, deletedAt: null },
    });
    if (!category) {
      throw new Error('Category not found');
    }

    return formatCategory(category);
  }

  async getCategoryBySlug(slug: string) {
    const category = await Category.findOne({ where: { slug } });
    if (!category) {
      throw new Error('Category not found');
    }

    return formatCategory(category);
  }

  async getAllCategoriesWithEnhancedPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    const { page, limit } = enhancedPagination;

    // Build query options with allowed filters and search fields
    const allowedFilters = ['name', 'slug', 'isActive'];
    const searchFields = ['name', 'description', 'slug'];

    const queryOptions = buildEnhancedListOptions(
      enhancedPagination,
      allowedFilters,
      searchFields
    );

    // Add product count using include
    const options = {
      ...queryOptions,
      include: [
        {
          model: Category.sequelize?.models.Product,
          as: 'products',
          attributes: [],
          required: false,
        },
      ],
      attributes: {
        include: [
          [
            Category.sequelize?.literal(
              '(SELECT COUNT(*) FROM "orderItems" WHERE "orderItems"."productId" = "Category"."id")'
            ),
            '_count',
          ],
        ],
      },
      group: ['Category.id'],
    };

    const { count, rows } = await Category.findAndCountAll(options as any);

    return buildPaginationResponse(
      formatCategoryList(rows),
      count,
      page,
      limit
    );
  }

  async getAllCategoriesWithPagination(paginationOptions: any) {
    const { page, limit, offset, sortBy, sortOrder, filters } =
      paginationOptions;

    const whereClause: any = { isActive: true, deletedAt: null };

    // Apply filters
    if (filters.name) {
      whereClause.name = { [Op.iLike]: `%${filters.name}%` };
    }

    const options = {
      where: whereClause,
      limit,
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]] as any,
    };

    const { count, rows } = await Category.findAndCountAll(options);

    return buildPaginationResponse(
      formatCategoryList(rows),
      count,
      page,
      limit
    );
  }

  async searchCategories(query: string) {
    const categories = await Category.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } },
          { slug: { [Op.iLike]: `%${query}%` } },
        ],
        isActive: true,
        deletedAt: null,
      },
      order: [['name', 'ASC']],
    });

    return formatCategoryList(categories);
  }

  async getCategoryWithProducts(id: string) {
    if (!Category.sequelize?.models.Product) {
      throw new Error('Product model not available');
    }

    const category = await Category.findOne({
      where: { id, isActive: true },
      include: [
        {
          model: Category.sequelize.models.Product,
          as: 'products',
          where: { isActive: true },
          required: false,
        },
      ],
    });

    if (!category) {
      throw new Error('Category not found');
    }

    return formatCategory(category);
  }

  async checkCategoryExists(id: string): Promise<boolean> {
    const category = await Category.findOne({
      where: { id, isActive: true, deletedAt: null },
      attributes: ['id'],
    });
    return !!category;
  }

  async getActiveCategories() {
    const categories = await Category.findAll({
      where: { isActive: true, deletedAt: null },
      order: [
        ['sortOrder', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    return formatCategoryList(categories);
  }

  async updateCategoryById(id: string, data: UpdateCategoryInput) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new Error('Category not found');
    }

    const updatedCategory = await category.update(data);
    return formatCategory(updatedCategory);
  }

  async softDeleteCategoryById(id: string) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new Error('Category not found');
    }

    // Check if category has products
    const productCount = await category.$count('products');
    if (productCount > 0) {
      throw new Error('Cannot delete category with existing products');
    }

    await category.destroy();
    return { message: 'Category deleted successfully' };
  }

  async restoreDeletedCategoryById(id: string) {
    const category = await Category.findByPk(id, { paranoid: false });
    if (!category) {
      throw new Error('Category not found');
    }

    if (!category.deletedAt) {
      throw new Error('Category is not deleted');
    }

    await category.restore();
    return formatCategory(category);
  }

  async getCategoriesBySearch(query: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new Error('Enhanced pagination not available');
    }

    const { page, limit } = enhancedPagination;

    const options = {
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } },
          { slug: { [Op.iLike]: `%${query}%` } },
        ],
        isActive: true,
      },
      limit: enhancedPagination.limit,
      offset: enhancedPagination.offset,
      order: [
        [enhancedPagination.sortBy, enhancedPagination.sortOrder.toUpperCase()],
      ],
    };

    const { count, rows } = await Category.findAndCountAll(options as any);

    return buildPaginationResponse(
      formatCategoryList(rows),
      count,
      page,
      limit
    );
  }

  async getCategoryStats() {
    if (!Category.sequelize) {
      throw new Error('Database connection not available');
    }

    const stats = await Category.findAll({
      attributes: [
        'id',
        'name',
        [
          Category.sequelize.literal(
            '(SELECT COUNT(*) FROM "products" WHERE "products"."categoryId" = "Category"."id")'
          ),
          'productCount',
        ],
        [
          Category.sequelize.literal(
            '(SELECT COALESCE(SUM("products"."stock"), 0) FROM "products" WHERE "products"."categoryId" = "Category"."id")'
          ),
          'totalStock',
        ],
        [
          Category.sequelize.literal(
            '(SELECT COALESCE(AVG("products"."price"), 0) FROM "products" WHERE "products"."categoryId" = "Category"."id")'
          ),
          'averagePrice',
        ],
      ],
      where: { isActive: true },
      group: ['Category.id', 'Category.name'],
      order: [[Category.sequelize.literal('productCount'), 'DESC'] as any],
    });

    return stats.map((stat: any) => ({
      categoryId: stat.id,
      categoryName: stat.name,
      productCount: parseInt(stat.getDataValue('productCount') || '0'),
      totalStock: parseInt(stat.getDataValue('totalStock') || '0'),
      averagePrice: parseFloat(stat.getDataValue('averagePrice') || '0'),
    }));
  }
}

export default new CategoryService();
