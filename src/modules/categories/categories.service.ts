import { Request } from 'express';
import { Op } from 'sequelize';
import Category from '../../database/models/Category';
import { AppError } from '../../utils/app-error';
import { MESSAGES } from '../../constants/messages';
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
  /**
   * Create a new category
   * @param data - Validated create payload
   * @returns Newly created category (formatted)
   */
  async createNewCategory(data: CreateCategoryInput) {
    const categoryData: any = {
      name: data.name,
      description: data.description,
      slug: data.slug,
      icon: data.icon,
      isActive: data.isActive !== undefined ? data.isActive : true,
      sortOrder: data.sortOrder || 0,
    };
    console.log('nohaaaaa7');

    const category = await Category.create(categoryData);
    console.log('nohaaaaa8');

    return formatCategory(category);
  }

  /**
   * Get category by ID
   * @param id - Category UUID
   * @returns Category (formatted)
   * @throws Error when not found
   */
  async getCategoryById(id: string) {
    const category = await Category.findOne({
      where: { id, isActive: true, deletedAt: null },
    });
    if (!category) {
      throw new AppError(MESSAGES.CATEGORY_NOT_FOUND, 404);
    }

    return formatCategory(category);
  }

  /**
   * Get category by slug
   * @param slug - Category slug
   * @returns Category (formatted)
   * @throws Error when not found
   */
  async getCategoryBySlug(slug: string) {
    const category = await Category.findOne({ where: { slug } });
    if (!category) {
      throw new AppError(MESSAGES.CATEGORY_NOT_FOUND, 404);
    }

    return formatCategory(category);
  }

  /**
   * List categories using enhanced pagination middleware
   * @param req - Express request with enhancedPagination context
   * @returns Paginated categories list
   */
  async getAllCategoriesWithEnhancedPagination(req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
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
              '(SELECT COUNT(*) FROM `product` WHERE `product`.`categoryId` = `Category`.`id`)'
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

  /**
   * Legacy/basic pagination list
   * @param paginationOptions - Page, limit, offset, sort and filters
   * @returns Paginated categories list
   */
  async getAllCategoriesWithPagination(paginationOptions: any) {
    const { page, limit, offset, sortBy, sortOrder, filters } =
      paginationOptions;

    const whereClause: any = { isActive: true, deletedAt: null };

    // Apply filters
    if (filters.name) {
      whereClause.name = { [Op.like]: `%${filters.name}%` };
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

  /**
   * Full-text search across name, description, slug
   * @param query - Search string
   * @returns Matching categories (formatted)
   */
  async searchCategories(query: string) {
    const categories = await Category.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } },
          { slug: { [Op.like]: `%${query}%` } },
        ],
        isActive: true,
        deletedAt: null,
      },
      order: [['name', 'ASC']],
    });

    return formatCategoryList(categories);
  }

  /**
   * Get a category with its active products
   * @param id - Category UUID
   * @returns Category with products (formatted)
   */
  async getCategoryWithProducts(id: string) {
    if (!Category.sequelize?.models.Product) {
      throw new AppError(MESSAGES.DATABASE_ERROR, 500);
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
      throw new AppError(MESSAGES.CATEGORY_NOT_FOUND, 404);
    }

    return formatCategory(category);
  }

  /**
   * Check if an active, non-deleted category exists
   * @param id - Category UUID
   * @returns True if exists
   */
  async checkCategoryExists(id: string): Promise<boolean> {
    const category = await Category.findOne({
      where: { id, isActive: true, deletedAt: null },
      attributes: ['id'],
    });
    return !!category;
  }

  /**
   * List active categories ordered by sortOrder then name
   * @returns Active categories (formatted)
   */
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

  /**
   * Update a category by ID
   * @param id - Category UUID
   * @param data - Partial update payload
   * @returns Updated category (formatted)
   */
  async updateCategoryById(id: string, data: UpdateCategoryInput) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new AppError(MESSAGES.CATEGORY_NOT_FOUND, 404);
    }

    const updatedCategory = await category.update(data);
    return formatCategory(updatedCategory);
  }

  /**
   * Soft delete a category if it has no products
   * @param id - Category UUID
   * @returns Delete confirmation message
   */
  async softDeleteCategoryById(id: string) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw new AppError(MESSAGES.CATEGORY_NOT_FOUND, 404);
    }

    // Check if category has products
    const productCount = await category.$count('products');
    if (productCount > 0) {
      throw new AppError(MESSAGES.CATEGORY_HAS_PRODUCTS, 400);
    }

    await category.destroy();
    return { message: MESSAGES.CATEGORY_DELETED };
  }

  /**
   * Restore a soft-deleted category
   * @param id - Category UUID
   * @returns Restored category (formatted)
   */
  async restoreDeletedCategoryById(id: string) {
    const category = await Category.findByPk(id, { paranoid: false });
    if (!category) {
      throw new AppError(MESSAGES.CATEGORY_NOT_FOUND, 404);
    }

    if (!category.deletedAt) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    await category.restore();
    return formatCategory(category);
  }

  /**
   * Search categories with enhanced pagination
   * @param query - Search string
   * @param req - Request with enhancedPagination
   * @returns Paginated search results
   */
  async getCategoriesBySearch(query: string, req: Request) {
    const { enhancedPagination } = req;
    if (!enhancedPagination) {
      throw new AppError(MESSAGES.BAD_REQUEST, 400);
    }

    const { page, limit } = enhancedPagination;

    const options = {
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } },
          { slug: { [Op.like]: `%${query}%` } },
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

  /**
   * Aggregate category-level statistics (product count, total stock, average price)
   * @returns Stats array per category
   */
  async getCategoryStats() {
    if (!Category.sequelize) {
      throw new AppError(MESSAGES.DATABASE_ERROR, 500);
    }

    const stats = await Category.findAll({
      attributes: [
        'id',
        'name',
        [
          Category.sequelize.literal(
            '(SELECT COUNT(*) FROM `product` WHERE `product`.`categoryId` = `Category`.`id`)'
          ),
          'productCount',
        ],
        [
          Category.sequelize.literal(
            '(SELECT COALESCE(SUM(`product`.`stock`), 0) FROM `product` WHERE `product`.`categoryId` = `Category`.`id`)'
          ),
          'totalStock',
        ],
        [
          Category.sequelize.literal(
            '(SELECT COALESCE(AVG(`product`.`price`), 0) FROM `product` WHERE `product`.`categoryId` = `Category`.`id`)'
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
