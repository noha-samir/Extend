import { Router } from 'express';
import categoryController from './categories.controller';
import { auth } from '../../middleware/auth';
import { requireRole } from '../../middleware/rbac';
import { enhancedPaginationMiddleware } from '../../middleware/enhanced-pagination';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validation';
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesQuerySchema,
  categoryIdParamSchema,
  categorySlugParamSchema,
} from './categories.validator';

/**
 * @swagger
 * components:
 *   parameters:
 *     CategoryIdParam:
 *       in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Category ID
 *     CategorySlugParam:
 *       in: path
 *       name: slug
 *       required: true
 *       schema:
 *         type: string
 *       description: Category slug
 *     PaginationQuery:
 *       in: query
 *       name: page
 *       schema:
 *         type: integer
 *         minimum: 1
 *         default: 1
 *       description: Page number
 *     LimitQuery:
 *       in: query
 *       name: limit
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 100
 *         default: 10
 *       description: Number of items per page
 *     SortByQuery:
 *       in: query
 *       name: sortBy
 *       schema:
 *         type: string
 *         enum: [id, name, slug, isActive, sortOrder, createdAt, updatedAt]
 *         default: createdAt
 *       description: Field to sort by
 *     SortOrderQuery:
 *       in: query
 *       name: sortOrder
 *       schema:
 *         type: string
 *         enum: [asc, desc]
 *         default: desc
 *       description: Sort order
 *     SearchQuery:
 *       in: query
 *       name: q
 *       schema:
 *         type: string
 *       description: Search query for name, description, or slug
 *     CategoryFilters:
 *       in: query
 *       name: name
 *       schema:
 *         type: string
 *       description: Filter by category name
 *     CategorySlugFilter:
 *       in: query
 *       name: slug
 *       schema:
 *         type: string
 *       description: Filter by category slug
 *     CategoryActiveFilter:
 *       in: query
 *       name: isActive
 *       schema:
 *         type: boolean
 *       description: Filter by active status
 */

const router = Router();

/**
 * @swagger
 * /api/v1/categories:
 *   get:
 *     summary: List categories with dynamic filtering, pagination, and sorting
 *     description: Use query params to filter by name, slug, isActive, and full-text search via q. Supports pagination and sorting.
 *     tags: [Categories - Client]
 *     parameters:
 *       - $ref: '#/components/parameters/PaginationQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - $ref: '#/components/parameters/SortByQuery'
 *       - $ref: '#/components/parameters/SortOrderQuery'
 *       - $ref: '#/components/parameters/CategoryFilters'
 *       - $ref: '#/components/parameters/CategorySlugFilter'
 *       - $ref: '#/components/parameters/CategoryActiveFilter'
 *       - $ref: '#/components/parameters/SearchQuery'
 *     responses:
 *       200:
 *         description: Paginated list of categories
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginationResponse'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/categories',
  validateQuery(listCategoriesQuerySchema),
  enhancedPaginationMiddleware,
  categoryController.list
);

// Removed legacy: /categories/active. Use /categories?isActive=true

// Removed legacy: /categories/search. Use /categories?q=...

/**
 * @swagger
 * /categories/{slug}:
 *   get:
 *     summary: Get category by slug
 *     description: Retrieve a category by its slug
 *     tags: [Categories - Client]
 *     parameters:
 *       - $ref: '#/components/parameters/CategorySlugParam'
 *     responses:
 *       200:
 *         description: Category details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/categories/:slug',
  validateParams(categorySlugParamSchema),
  categoryController.getBySlug
);

/**
 * @swagger
 * /admin/categories:
 *   get:
 *     summary: Get all categories with enhanced pagination, sorting, and filtering
 *     description: Retrieve categories with support for pagination, sorting, and filtering
 *     tags: [Categories - Admin]
 *     parameters:
 *       - $ref: '#/components/parameters/PaginationQuery'
 *       - $ref: '#/components/parameters/LimitQuery'
 *       - $ref: '#/components/parameters/SortByQuery'
 *       - $ref: '#/components/parameters/SortOrderQuery'
 *       - $ref: '#/components/parameters/CategoryFilters'
 *       - $ref: '#/components/parameters/CategorySlugFilter'
 *       - $ref: '#/components/parameters/CategoryActiveFilter'
 *       - $ref: '#/components/parameters/SearchQuery'
 *     responses:
 *       200:
 *         description: Paginated list of categories
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginationResponse'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/admin/categories',
  auth(true),
  requireRole('admin'),
  validateQuery(listCategoriesQuerySchema),
  enhancedPaginationMiddleware,
  categoryController.list
);

/**
 * @swagger
 * /admin/categories:
 *   post:
 *     summary: Create a new category
 *     description: Create a new category with the provided data
 *     tags: [Categories - Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               description:
 *                 type: string
 *                 minLength: 1
 *               slug:
 *                 type: string
 *                 maxLength: 50
 *               icon:
 *                 type: string
 *                 maxLength: 100
 *               isActive:
 *                 type: boolean
 *                 default: true
 *               sortOrder:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *     responses:
 *       201:
 *         description: Category created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/admin/categories',
  auth(true),
  requireRole('admin'),
  validateBody(createCategorySchema),
  categoryController.create
);

/**
 * @swagger
 * /admin/categories/{id}:
 *   get:
 *     summary: Get category by ID
 *     description: Retrieve a category by its ID
 *     tags: [Categories - Admin]
 *     parameters:
 *       - $ref: '#/components/parameters/CategoryIdParam'
 *     responses:
 *       200:
 *         description: Category details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/admin/categories/:id',
  auth(true),
  requireRole('admin'),
  validateParams(categoryIdParamSchema),
  categoryController.get
);

/**
 * @swagger
 * /admin/categories/{id}:
 *   put:
 *     summary: Update category
 *     description: Update an existing category with the provided data
 *     tags: [Categories - Admin]
 *     parameters:
 *       - $ref: '#/components/parameters/CategoryIdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               description:
 *                 type: string
 *                 minLength: 1
 *               slug:
 *                 type: string
 *                 maxLength: 50
 *               icon:
 *                 type: string
 *                 maxLength: 100
 *               isActive:
 *                 type: boolean
 *               sortOrder:
 *                 type: integer
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Category updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  '/admin/categories/:id',
  auth(true),
  requireRole('admin'),
  validateParams(categoryIdParamSchema),
  validateBody(updateCategorySchema),
  categoryController.update
);

/**
 * @swagger
 * /admin/categories/{id}:
 *   delete:
 *     summary: Soft delete category
 *     description: Soft delete a category (sets deletedAt timestamp)
 *     tags: [Categories - Admin]
 *     parameters:
 *       - $ref: '#/components/parameters/CategoryIdParam'
 *     responses:
 *       200:
 *         description: Category deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  '/admin/categories/:id',
  auth(true),
  requireRole('admin'),
  validateParams(categoryIdParamSchema),
  categoryController.softDelete
);

/**
 * @swagger
 * /admin/categories/{id}/restore:
 *   patch:
 *     summary: Restore deleted category
 *     description: Restore a soft-deleted category
 *     tags: [Categories - Admin]
 *     parameters:
 *       - $ref: '#/components/parameters/CategoryIdParam'
 *     responses:
 *       200:
 *         description: Category restored successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Category'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch(
  '/admin/categories/:id/restore',
  auth(true),
  requireRole('admin'),
  validateParams(categoryIdParamSchema),
  categoryController.restore
);

export default router;
