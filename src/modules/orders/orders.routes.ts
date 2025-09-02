import { Router } from 'express';
import { enhancedPaginationMiddleware } from '../../middleware/enhanced-pagination';
import { auth } from '../../middleware/auth';
import { requireRole } from '../../middleware/rbac';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../../middleware/validation';
import orderController from './orders.controller';
import {
  createOrderClientSchema,
  updateOrderClientSchema,
  createOrderAdminSchema,
  updateOrderAdminSchema,
  orderIdParamSchema,
  listOrdersQuerySchema,
} from './orders.validator';

const r = Router();

/**
 * @swagger
 * /api/v1/orders:
 *   post:
 *     summary: Create a new order (Client)
 *     description: Create a new order for the authenticated client. The order will be associated with the authenticated user.
 *     tags: [Orders - Client]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderClientRequest'
 *           example:
 *             totalAmount: 299.99
 *             currency: "USD"
 *             shippingAddress: "123 Main St, New York, NY 10001"
 *             billingAddress: "123 Main St, New York, NY 10001"
 *             notes: "Please deliver during business hours"
 *             orderItems:
 *               - productId: "123e4567-e89b-12d3-a456-426614174000"
 *                 quantity: 2
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order created successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "draft"
 *                 totalAmount: 299.99
 *                 currency: "USD"
 *                 shippingAddress: "123 Main St, New York, NY 10001"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Please deliver during business hours"
 *                 createdAt: "2024-01-01T00:00:00.000Z"
 *                 updatedAt: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - client role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 */
r.post(
  '/orders',
  auth(true),
  requireRole('client'),
  validateBody(createOrderClientSchema),
  orderController.create
);

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get all orders for authenticated client
 *     description: Retrieve a paginated list of orders for the authenticated client. Clients can only see their own orders.
 *     tags: [Orders - Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, pending, confirmed, processing, shipped, delivered, cancelled]
 *         description: Filter orders by status
 *     responses:
 *       200:
 *         description: List of orders retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Orders retrieved successfully"
 *               data:
 *                 - id: "123e4567-e89b-12d3-a456-426614174000"
 *                   userId: "123e4567-e89b-12d3-a456-426614174001"
 *                   orderNumber: "ORD-2024-001"
 *                   status: "confirmed"
 *                   totalAmount: 299.99
 *                   currency: "USD"
 *                   shippingAddress: "123 Main St, New York, NY 10001"
 *                   billingAddress: "123 Main St, New York, NY 10001"
 *                   notes: "Please deliver during business hours"
 *                   createdAt: "2024-01-01T00:00:00.000Z"
 *                   updatedAt: "2024-01-01T00:00:00.000Z"
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 25
 *                 totalPages: 3
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - client role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 */
r.get(
  '/orders',
  auth(true),
  requireRole('client'),
  validateQuery(listOrdersQuerySchema),
  enhancedPaginationMiddleware,
  orderController.list
);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   get:
 *     summary: Get order by ID (Client)
 *     description: Retrieve a specific order by ID. Clients can only access their own orders.
 *     tags: [Orders - Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order retrieved successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "confirmed"
 *                 totalAmount: 299.99
 *                 currency: "USD"
 *                 shippingAddress: "123 Main St, New York, NY 10001"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Please deliver during business hours"
 *                 createdAt: "2024-01-01T00:00:00.000Z"
 *                 updatedAt: "2024-01-01T00:00:00.000Z"
 *                 user:
 *                   id: "123e4567-e89b-12d3-a456-426614174001"
 *                   email: "john.doe@example.com"
 *                   firstName: "John"
 *                   lastName: "Doe"
 *                   role: "client"
 *                   isActive: true
 *                 orderItems:
 *                   - id: "123e4567-e89b-12d3-a456-426614174002"
 *                     orderId: "123e4567-e89b-12d3-a456-426614174000"
 *                     productId: "123e4567-e89b-12d3-a456-426614174003"
 *                     quantity: 2
 *                     unitPrice: 149.99
 *                     totalPrice: 299.98
 *                     product:
 *                       id: "123e4567-e89b-12d3-a456-426614174003"
 *                       name: "iPhone 15 Pro"
 *                       price: 149.99
 *                       stock: 100
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - client role required or order belongs to another user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
r.get(
  '/orders/:id',
  auth(true),
  requireRole('client'),
  validateParams(orderIdParamSchema),
  orderController.get
);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   patch:
 *     summary: Update order (Client)
 *     description: Update an existing order by ID. Clients can only update their own orders.
 *     tags: [Orders - Client]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderClientRequest'
 *           example:
 *             totalAmount: 399.99
 *             currency: "USD"
 *             shippingAddress: "456 Oak Ave, Los Angeles, CA 90210"
 *             notes: "Updated delivery instructions"
 *     responses:
 *       200:
 *         description: Order updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order updated successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "confirmed"
 *                 totalAmount: 399.99
 *                 currency: "USD"
 *                 shippingAddress: "456 Oak Ave, Los Angeles, CA 90210"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Updated delivery instructions"
 *                 updatedAt: "2024-01-01T01:00:00.000Z"
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - client role required or order belongs to another user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       410:
 *         description: Order was deleted by admin
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
r.patch(
  '/orders/:id',
  auth(true),
  requireRole('client'),
  validateParams(orderIdParamSchema),
  validateBody(updateOrderClientSchema),
  orderController.update
);

/**
 * @swagger
 * /api/v1/admin/orders:
 *   post:
 *     summary: Create a new order (Admin)
 *     description: Create a new order on behalf of any user. This endpoint requires admin authentication.
 *     tags: [Orders - Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderAdminRequest'
 *           example:
 *             userId: "123e4567-e89b-12d3-a456-426614174000"
 *             orderNumber: "ORD-2024-001"
 *             totalAmount: 299.99
 *             currency: "USD"
 *             status: "pending"
 *             shippingAddress: "123 Main St, New York, NY 10001"
 *             billingAddress: "123 Main St, New York, NY 10001"
 *             notes: "Admin created order"
 *             orderItems:
 *               - productId: "123e4567-e89b-12d3-a456-426614174000"
 *                 quantity: 2
 *                 unitPrice: 149.99
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order created successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "pending"
 *                 totalAmount: 299.99
 *                 currency: "USD"
 *                 shippingAddress: "123 Main St, New York, NY 10001"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Admin created order"
 *                 createdAt: "2024-01-01T00:00:00.000Z"
 *                 updatedAt: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 */
r.post(
  '/admin/orders',
  auth(true),
  requireRole('admin'),
  validateBody(createOrderAdminSchema),
  orderController.createAdmin
);

/**
 * @swagger
 * /api/v1/admin/orders:
 *   get:
 *     summary: Get all orders (Admin)
 *     description: Retrieve a paginated list of all orders in the system. This endpoint requires admin authentication.
 *     tags: [Orders - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, pending, confirmed, processing, shipped, delivered, cancelled]
 *         description: Filter orders by status
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter orders by user ID
 *     responses:
 *       200:
 *         description: List of orders retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Orders retrieved successfully"
 *               data:
 *                 - id: "123e4567-e89b-12d3-a456-426614174000"
 *                   userId: "123e4567-e89b-12d3-a456-426614174001"
 *                   orderNumber: "ORD-2024-001"
 *                   status: "confirmed"
 *                   totalAmount: 299.99
 *                   currency: "USD"
 *                   shippingAddress: "123 Main St, New York, NY 10001"
 *                   billingAddress: "123 Main St, New York, NY 10001"
 *                   notes: "Please deliver during business hours"
 *                   createdAt: "2024-01-01T00:00:00.000Z"
 *                   updatedAt: "2024-01-01T00:00:00.000Z"
 *               pagination:
 *                 page: 1
 *                 limit: 10
 *                 total: 150
 *                 totalPages: 15
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 */
r.get(
  '/admin/orders',
  auth(true),
  requireRole('admin'),
  validateQuery(listOrdersQuerySchema),
  enhancedPaginationMiddleware,
  orderController.listAdmin
);

/**
 * @swagger
 * /api/v1/admin/orders/{id}:
 *   get:
 *     summary: Get order by ID (Admin)
 *     description: Retrieve a specific order by ID. Admins can access any order in the system.
 *     tags: [Orders - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order retrieved successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "confirmed"
 *                 totalAmount: 299.99
 *                 currency: "USD"
 *                 shippingAddress: "123 Main St, New York, NY 10001"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Please deliver during business hours"
 *                 createdAt: "2024-01-01T00:00:00.000Z"
 *                 updatedAt: "2024-01-01T00:00:00.000Z"
 *                 user:
 *                   id: "123e4567-e89b-12d3-a456-426614174001"
 *                   email: "john.doe@example.com"
 *                   firstName: "John"
 *                   lastName: "Doe"
 *                   role: "client"
 *                   isActive: true
 *                 orderItems:
 *                   - id: "123e4567-e89b-12d3-a456-426614174002"
 *                     orderId: "123e4567-e89b-12d3-a456-426614174000"
 *                     productId: "123e4567-e89b-12d3-a456-426614174003"
 *                     quantity: 2
 *                     unitPrice: 149.99
 *                     totalPrice: 299.98
 *                     product:
 *                       id: "123e4567-e89b-12d3-a456-426614174003"
 *                       name: "iPhone 15 Pro"
 *                       price: 149.99
 *                       stock: 100
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
r.get(
  '/admin/orders/:id',
  auth(true),
  requireRole('admin'),
  validateParams(orderIdParamSchema),
  orderController.getAdmin
);

/**
 * @swagger
 * /api/v1/admin/orders/{id}:
 *   patch:
 *     summary: Update order (Admin)
 *     description: Update an existing order by ID. Admins can update any order in the system.
 *     tags: [Orders - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderAdminRequest'
 *           example:
 *             status: "processing"
 *             totalAmount: 399.99
 *             userId: "123e4567-e89b-12d3-a456-426614174000"
 *             shippingAddress: "456 Oak Ave, Los Angeles, CA 90210"
 *             notes: "Updated by admin"
 *     responses:
 *       200:
 *         description: Order updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order updated successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "processing"
 *                 totalAmount: 399.99
 *                 currency: "USD"
 *                 shippingAddress: "456 Oak Ave, Los Angeles, CA 90210"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Updated by admin"
 *                 updatedAt: "2024-01-01T01:00:00.000Z"
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
r.patch(
  '/admin/orders/:id',
  auth(true),
  requireRole('admin'),
  validateParams(orderIdParamSchema),
  validateBody(updateOrderAdminSchema),
  orderController.updateAdmin
);

/**
 * @swagger
 * /api/v1/admin/orders/{id}:
 *   delete:
 *     summary: Soft delete an order (Admin)
 *     description: Soft delete an order by ID. The order is marked as deleted but not permanently removed from the database. This endpoint requires admin authentication.
 *     tags: [Orders - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order soft deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order deleted successfully"
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthorizationError'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
r.delete(
  '/admin/orders/:id',
  auth(true),
  requireRole('admin'),
  validateParams(orderIdParamSchema),
  orderController.softDelete
);

/**
 * @swagger
 * /api/v1/admin/orders/{id}/restore:
 *   post:
 *     summary: Restore a soft deleted order (Admin)
 *     description: Restore a soft deleted order by ID. This endpoint requires admin authentication.
 *     tags: [Orders - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order restored successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: "Order restored successfully"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 userId: "123e4567-e89b-12d3-a456-426614174001"
 *                 orderNumber: "ORD-2024-001"
 *                 status: "confirmed"
 *                 totalAmount: 299.99
 *                 currency: "USD"
 *                 shippingAddress: "123 Main St, New York, NY 10001"
 *                 billingAddress: "123 Main St, New York, NY 10001"
 *                 notes: "Please deliver during business hours"
 *                 createdAt: "2024-01-01T00:00:00.000Z"
 *                 updatedAt: "2024-01-01T02:00:00.000Z"
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
r.post(
  '/admin/orders/:id/restore',
  auth(true),
  requireRole('admin'),
  validateParams(orderIdParamSchema),
  orderController.restore
);

export default r;
