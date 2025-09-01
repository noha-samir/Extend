import swaggerJSDoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'E-commerce API',
      version: '1.0.0',
      description:
        'Complete eCommerce API with Node.js, TypeScript, and Sequelize ORM',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [
      {
        url: process.env.SWAGGER_SERVER ?? 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication',
        },
      },
      schemas: {
        // Error Response Schema
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string', description: 'Error message' },
            success: { type: 'boolean', example: false },
          },
        },

        // User Schemas
        CreateUserRequest: {
          type: 'object',
          required: ['email', 'password', 'firstName', 'lastName'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'user@example.com',
            },
            password: {
              type: 'string',
              minLength: 6,
              maxLength: 255,
              description: 'User password (min 6 characters)',
              example: 'password123',
            },
            firstName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'User first name',
              example: 'John',
            },
            lastName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'User last name',
              example: 'Doe',
            },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              default: 'client',
              description: 'User role',
            },
            isActive: {
              type: 'boolean',
              default: true,
              description: 'Whether user is active',
            },
          },
        },
        UpdateUserRequest: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            password: {
              type: 'string',
              minLength: 6,
              maxLength: 255,
              description: 'User password (min 6 characters)',
            },
            firstName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'User first name',
            },
            lastName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'User last name',
            },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              description: 'User role',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether user is active',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique user identifier',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            firstName: { type: 'string', description: 'User first name' },
            lastName: { type: 'string', description: 'User last name' },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              description: 'User role',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether user is active',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
            deletedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Soft delete timestamp',
            },
          },
        },

        // Product Schemas
        CreateProductRequest: {
          type: 'object',
          required: ['name', 'description', 'price'],
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              description: 'Product name',
              example: 'iPhone 15 Pro',
            },
            description: {
              type: 'string',
              minLength: 1,
              description: 'Product description',
              example: 'Latest iPhone with advanced features',
            },
            price: {
              type: 'number',
              minimum: 0,
              description: 'Product price',
              example: 999.99,
            },
            stock: {
              type: 'integer',
              minimum: 0,
              default: 0,
              description: 'Available stock quantity',
              example: 50,
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              description: 'Product image URL',
              example: 'https://example.com/image.jpg',
            },
            category: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'Product category',
              example: 'Electronics',
            },
            isActive: {
              type: 'boolean',
              default: true,
              description: 'Whether product is active',
            },
          },
        },
        UpdateProductRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              description: 'Product name',
            },
            description: {
              type: 'string',
              minLength: 1,
              description: 'Product description',
            },
            price: {
              type: 'number',
              minimum: 0,
              description: 'Product price',
            },
            stock: {
              type: 'integer',
              minimum: 0,
              description: 'Available stock quantity',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              description: 'Product image URL',
            },
            category: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              description: 'Product category',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether product is active',
            },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique product identifier',
            },
            name: { type: 'string', description: 'Product name' },
            description: { type: 'string', description: 'Product description' },
            price: { type: 'number', description: 'Product price' },
            stock: { type: 'integer', description: 'Available stock quantity' },
            imageUrl: {
              type: 'string',
              nullable: true,
              description: 'Product image URL',
            },
            category: {
              type: 'string',
              nullable: true,
              description: 'Product category',
            },
            isActive: {
              type: 'boolean',
              description: 'Whether product is active',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
            deletedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Soft delete timestamp',
            },
          },
        },

        // Order Schemas
        CreateOrderClientRequest: {
          type: 'object',
          required: ['total'],
          properties: {
            total: {
              type: 'number',
              minimum: 0,
              description: 'Order total amount',
              example: 299.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 8,
              default: 'USD',
              description: 'Order currency',
              example: 'USD',
            },
          },
        },
        UpdateOrderClientRequest: {
          type: 'object',
          properties: {
            total: {
              type: 'number',
              minimum: 0,
              description: 'Order total amount',
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 8,
              description: 'Order currency',
            },
          },
        },
        CreateOrderAdminRequest: {
          type: 'object',
          required: ['userId', 'number', 'total'],
          properties: {
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID for the order',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            number: {
              type: 'string',
              minLength: 1,
              maxLength: 32,
              description: 'Order number',
              example: 'ORD-2024-001',
            },
            total: {
              type: 'number',
              minimum: 0,
              description: 'Order total amount',
              example: 299.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 8,
              default: 'USD',
              description: 'Order currency',
              example: 'USD',
            },
            status: {
              type: 'string',
              enum: ['draft', 'pending', 'paid', 'cancelled'],
              default: 'draft',
              description: 'Order status',
            },
          },
        },
        UpdateOrderAdminRequest: {
          type: 'object',
          properties: {
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID for the order',
            },
            number: {
              type: 'string',
              minLength: 1,
              maxLength: 32,
              description: 'Order number',
            },
            total: {
              type: 'number',
              minimum: 0,
              description: 'Order total amount',
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 8,
              description: 'Order currency',
            },
            status: {
              type: 'string',
              enum: ['draft', 'pending', 'paid', 'cancelled'],
              description: 'Order status',
            },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Unique order identifier',
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'User ID who placed the order',
            },
            number: { type: 'string', description: 'Order number' },
            status: {
              type: 'string',
              enum: ['draft', 'pending', 'paid', 'cancelled'],
              description: 'Order status',
            },
            total: { type: 'number', description: 'Order total amount' },
            currency: { type: 'string', description: 'Order currency' },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
            deletedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Soft delete timestamp',
            },
          },
        },

        // Pagination Schema
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              minimum: 1,
              description: 'Current page number',
            },
            limit: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              description: 'Items per page',
            },
            total: { type: 'integer', description: 'Total number of items' },
            totalPages: {
              type: 'integer',
              description: 'Total number of pages',
            },
          },
        },

        // Success Response Schema
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object', description: 'Response data' },
            pagination: { $ref: '#/components/schemas/Pagination' },
          },
        },
      },
    },
    tags: [
      {
        name: 'Products',
        description: 'Product management endpoints',
      },
      {
        name: 'Orders (Client)',
        description: 'Order management endpoints for clients',
      },
      {
        name: 'Orders (Admin)',
        description: 'Order management endpoints for administrators',
      },
      {
        name: 'Users (Admin)',
        description: 'User management endpoints for administrators',
      },
      {
        name: 'Health',
        description: 'Health check endpoints',
      },
    ],
  },
  apis: ['./src/modules/**/*.routes.ts', './src/docs/*.yaml'],
});
