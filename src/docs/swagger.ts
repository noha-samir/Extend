import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-commerce API',
      version: '1.0.0',
      description:
        'A comprehensive e-commerce API with user management, product catalog, order processing, and order item management. All APIs require authentication via Bearer token.',
      contact: {
        name: 'API Support',
        email: 'support@ecommerce.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.ecommerce.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description:
            'JWT token for authentication. Include "Bearer <token>" in Authorization header.',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            firstName: { type: 'string', minLength: 1, maxLength: 100 },
            lastName: { type: 'string', minLength: 1, maxLength: 100 },
            role: { type: 'string', enum: ['admin', 'client'] },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: [
            'id',
            'email',
            'firstName',
            'lastName',
            'role',
            'isActive',
          ],
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string' },
            price: { type: 'number', minimum: 0, format: 'decimal' },
            stock: { type: 'integer', minimum: 0 },
            category: { type: 'string', maxLength: 100 },
            imageUrl: { type: 'string', format: 'uri' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'name', 'description', 'price', 'stock', 'isActive'],
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            orderNumber: { type: 'string', minLength: 1, maxLength: 32 },
            status: {
              type: 'string',
              enum: [
                'draft',
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
              ],
            },
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: { type: 'string', minLength: 1, maxLength: 3 },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            user: { $ref: '#/components/schemas/User' },
            orderItems: {
              type: 'array',
              items: { $ref: '#/components/schemas/OrderItem' },
            },
          },
          required: [
            'id',
            'userId',
            'orderNumber',
            'status',
            'totalAmount',
            'currency',
          ],
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            orderId: { type: 'string', format: 'uuid' },
            productId: { type: 'string', format: 'uuid' },
            quantity: { type: 'integer', minimum: 1 },
            unitPrice: { type: 'number', minimum: 0, format: 'decimal' },
            totalPrice: { type: 'number', minimum: 0, format: 'decimal' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            product: { $ref: '#/components/schemas/Product' },
          },
          required: [
            'id',
            'orderId',
            'productId',
            'quantity',
            'unitPrice',
            'totalPrice',
          ],
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', minLength: 1, maxLength: 100 },
            description: { type: 'string' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'name', 'isActive'],
        },
        CreateUserRequest: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6, maxLength: 255 },
            firstName: { type: 'string', minLength: 1, maxLength: 100 },
            lastName: { type: 'string', minLength: 1, maxLength: 100 },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              default: 'client',
            },
            isActive: { type: 'boolean', default: true },
          },
          required: ['email', 'password', 'firstName', 'lastName'],
        },
        UpdateUserRequest: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6, maxLength: 255 },
            firstName: { type: 'string', minLength: 1, maxLength: 100 },
            lastName: { type: 'string', minLength: 1, maxLength: 100 },
            role: { type: 'string', enum: ['admin', 'client'] },
            isActive: { type: 'boolean' },
          },
        },
        CreateProductRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', minLength: 1, maxLength: 1000 },
            price: { type: 'number', positive: true, precision: 2 },
            stock: { type: 'integer', minimum: 0, default: 0 },
            category: { type: 'string', minLength: 1, maxLength: 100 },
            imageUrl: { type: 'string', format: 'uri' },
            isActive: { type: 'boolean', default: true },
          },
          required: ['name', 'description', 'price'],
        },
        UpdateProductRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1, maxLength: 255 },
            description: { type: 'string', minLength: 1, maxLength: 1000 },
            price: { type: 'number', positive: true, precision: 2 },
            stock: { type: 'integer', minimum: 0 },
            category: { type: 'string', minLength: 1, maxLength: 100 },
            imageUrl: { type: 'string', format: 'uri' },
            isActive: { type: 'boolean' },
          },
        },
        CreateOrderRequest: {
          type: 'object',
          properties: {
            userId: { type: 'string', format: 'uuid' },
            orderNumber: { type: 'string', minLength: 1, maxLength: 32 },
            status: {
              type: 'string',
              enum: [
                'draft',
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
              ],
              default: 'draft',
            },
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              default: 'USD',
            },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
            orderItems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string', format: 'uuid' },
                  quantity: { type: 'integer', minimum: 1 },
                  unitPrice: { type: 'number', minimum: 0, format: 'decimal' },
                },
                required: ['productId', 'quantity', 'unitPrice'],
              },
            },
          },
          required: ['userId', 'orderNumber', 'totalAmount', 'orderItems'],
        },
        CreateOrderClientRequest: {
          type: 'object',
          properties: {
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              default: 'USD',
            },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
            orderItems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string', format: 'uuid' },
                  quantity: { type: 'integer', minimum: 1 },
                },
                required: ['productId', 'quantity'],
              },
            },
          },
          required: ['totalAmount', 'orderItems'],
        },
        CreateOrderAdminRequest: {
          type: 'object',
          properties: {
            userId: { type: 'string', format: 'uuid' },
            orderNumber: { type: 'string', minLength: 1, maxLength: 32 },
            status: {
              type: 'string',
              enum: [
                'draft',
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
              ],
              default: 'draft',
            },
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              default: 'USD',
            },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
            orderItems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string', format: 'uuid' },
                  quantity: { type: 'integer', minimum: 1 },
                  unitPrice: { type: 'number', minimum: 0, format: 'decimal' },
                },
                required: ['productId', 'quantity', 'unitPrice'],
              },
            },
          },
          required: ['userId', 'orderNumber', 'totalAmount', 'orderItems'],
        },
        UpdateOrderRequest: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: [
                'draft',
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
              ],
            },
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: { type: 'string', minLength: 1, maxLength: 3 },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
          },
        },
        UpdateOrderClientRequest: {
          type: 'object',
          properties: {
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: { type: 'string', minLength: 1, maxLength: 3 },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
          },
        },
        UpdateOrderAdminRequest: {
          type: 'object',
          properties: {
            userId: { type: 'string', format: 'uuid' },
            orderNumber: { type: 'string', minLength: 1, maxLength: 32 },
            status: {
              type: 'string',
              enum: [
                'draft',
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
              ],
            },
            totalAmount: { type: 'number', minimum: 0, format: 'decimal' },
            currency: { type: 'string', minLength: 1, maxLength: 3 },
            shippingAddress: { type: 'string' },
            billingAddress: { type: 'string' },
            notes: { type: 'string' },
          },
        },
        CreateOrderItemRequest: {
          type: 'object',
          properties: {
            productId: { type: 'string', format: 'uuid' },
            quantity: { type: 'integer', minimum: 1 },
            unitPrice: { type: 'number', minimum: 0, format: 'decimal' },
          },
          required: ['productId', 'quantity'],
        },
        UpdateOrderItemRequest: {
          type: 'object',
          properties: {
            quantity: { type: 'integer', minimum: 1 },
            unitPrice: { type: 'number', minimum: 0, format: 'decimal' },
          },
        },
        CreateCategoryRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1, maxLength: 100 },
            description: { type: 'string' },
            isActive: { type: 'boolean', default: true },
          },
          required: ['name'],
        },
        UpdateCategoryRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1, maxLength: 100 },
            description: { type: 'string' },
            isActive: { type: 'boolean' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            limit: { type: 'integer', minimum: 1, maximum: 100 },
            total: { type: 'integer', minimum: 0 },
            totalPages: { type: 'integer', minimum: 0 },
          },
          required: ['page', 'limit', 'total', 'totalPages'],
        },
        PaginationResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: { type: 'array', items: { type: 'object' } },
            pagination: { $ref: '#/components/schemas/Pagination' },
          },
          required: ['success', 'message', 'data', 'pagination'],
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            error: { type: 'string' },
          },
          required: ['success', 'message'],
        },
        AuthenticationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Unauthorized access.' },
            error: {
              type: 'string',
              enum: [
                'Missing Authorization header',
                'Invalid token format',
                'Token expired',
                'Invalid token',
              ],
            },
          },
          required: ['success', 'message', 'error'],
        },
        AuthorizationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Access forbidden.' },
            error: {
              type: 'string',
              example: 'Access denied. Required roles: admin',
            },
          },
          required: ['success', 'message', 'error'],
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: { type: 'object' },
            pagination: { $ref: '#/components/schemas/Pagination' },
          },
          required: ['success', 'message'],
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    './src/modules/**/*.routes.ts',
    './src/app.ts',
    './src/routes/**/*.ts',
  ],
};

export default swaggerJsdoc(options);
