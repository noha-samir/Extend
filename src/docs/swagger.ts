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
        // Common schemas
        UUID: {
          type: 'string',
          format: 'uuid',
          pattern:
            '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1, example: 1 },
            limit: { type: 'integer', minimum: 1, maximum: 100, example: 10 },
            total: { type: 'integer', minimum: 0, example: 100 },
            totalPages: { type: 'integer', minimum: 0, example: 10 },
          },
          required: ['page', 'limit', 'total', 'totalPages'],
        },

        // User schemas
        User: {
          type: 'object',
          properties: {
            id: { $ref: '#/components/schemas/UUID' },
            email: {
              type: 'string',
              format: 'email',
              maxLength: 255,
              example: 'john.doe@example.com',
            },
            firstName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'John',
            },
            lastName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Doe',
            },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              example: 'client',
            },
            isActive: { type: 'boolean', example: true },
            phone: {
              type: 'string',
              pattern: '^\\+?[\\d\\s\\-\\(\\)]+$',
              maxLength: 20,
              example: '+1 (555) 123-4567',
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              example: '1990-01-01',
            },
            address: {
              type: 'object',
              properties: {
                street: {
                  type: 'string',
                  maxLength: 200,
                  example: '123 Main St',
                },
                city: { type: 'string', maxLength: 100, example: 'New York' },
                state: { type: 'string', maxLength: 100, example: 'NY' },
                zipCode: { type: 'string', maxLength: 20, example: '10001' },
                country: { type: 'string', maxLength: 100, example: 'USA' },
              },
            },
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

        // Product schemas
        Product: {
          type: 'object',
          properties: {
            id: { $ref: '#/components/schemas/UUID' },
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              example: 'iPhone 15 Pro',
            },
            description: {
              type: 'string',
              minLength: 1,
              maxLength: 1000,
              example: 'Latest iPhone with advanced features',
            },
            price: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 999.99,
            },
            stock: {
              type: 'integer',
              minimum: 0,
              maximum: 1000000,
              example: 100,
            },
            categoryId: { $ref: '#/components/schemas/UUID' },
            imageUrl: {
              type: 'string',
              format: 'uri',
              maxLength: 500,
              example: 'https://example.com/iphone15.jpg',
            },
            isActive: { type: 'boolean', example: true },
            sku: {
              type: 'string',
              pattern: '^[A-Z0-9-]+$',
              maxLength: 100,
              example: 'IPHONE15-PRO-256',
            },
            weight: {
              type: 'number',
              minimum: 0,
              maximum: 999.99,
              precision: 2,
              example: 0.5,
            },
            dimensions: {
              type: 'object',
              properties: {
                length: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 15.0,
                },
                width: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 7.5,
                },
                height: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 0.8,
                },
              },
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'name', 'description', 'price', 'stock', 'isActive'],
        },

        // Order schemas
        Order: {
          type: 'object',
          properties: {
            id: { $ref: '#/components/schemas/UUID' },
            userId: { $ref: '#/components/schemas/UUID' },
            orderNumber: {
              type: 'string',
              minLength: 1,
              maxLength: 32,
              pattern: '^[A-Z0-9-]+$',
              example: 'ORD-2024-001',
            },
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
              example: 'confirmed',
            },
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 299.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Please deliver during business hours',
            },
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
            id: { $ref: '#/components/schemas/UUID' },
            orderId: { $ref: '#/components/schemas/UUID' },
            productId: { $ref: '#/components/schemas/UUID' },
            quantity: {
              type: 'integer',
              minimum: 1,
              maximum: 1000,
              example: 2,
            },
            unitPrice: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 149.99,
            },
            totalPrice: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 299.98,
            },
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

        // Category schemas
        Category: {
          type: 'object',
          properties: {
            id: { $ref: '#/components/schemas/UUID' },
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Electronics',
            },
            description: {
              type: 'string',
              maxLength: 1000,
              example: 'Electronic devices and accessories',
            },
            slug: {
              type: 'string',
              minLength: 1,
              maxLength: 50,
              pattern: '^[a-z0-9-]+$',
              example: 'electronics',
            },
            icon: {
              type: 'string',
              maxLength: 100,
              example: 'fas fa-mobile-alt',
            },
            isActive: { type: 'boolean', example: true },
            sortOrder: {
              type: 'integer',
              minimum: 0,
              maximum: 9999,
              example: 1,
            },
            parentId: { $ref: '#/components/schemas/UUID' },
            metaTitle: {
              type: 'string',
              maxLength: 60,
              example: 'Electronics - Best Deals',
            },
            metaDescription: {
              type: 'string',
              maxLength: 160,
              example: 'Find the best deals on electronics and accessories',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              maxLength: 500,
              example: 'https://example.com/electronics.jpg',
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'name', 'isActive'],
        },

        // Request schemas
        CreateUserRequest: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
              maxLength: 255,
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              minLength: 8,
              maxLength: 255,
              pattern:
                '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]',
              example: 'SecurePass123!',
              description:
                'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
            },
            firstName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'John',
            },
            lastName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Doe',
            },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              default: 'client',
              example: 'client',
            },
            isActive: { type: 'boolean', default: true, example: true },
            phone: {
              type: 'string',
              pattern: '^\\+?[\\d\\s\\-\\(\\)]+$',
              maxLength: 20,
              example: '+1 (555) 123-4567',
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              example: '1990-01-01',
            },
            address: {
              type: 'object',
              properties: {
                street: {
                  type: 'string',
                  maxLength: 200,
                  example: '123 Main St',
                },
                city: { type: 'string', maxLength: 100, example: 'New York' },
                state: { type: 'string', maxLength: 100, example: 'NY' },
                zipCode: { type: 'string', maxLength: 20, example: '10001' },
                country: { type: 'string', maxLength: 100, example: 'USA' },
              },
            },
          },
          required: ['email', 'password', 'firstName', 'lastName'],
        },

        UpdateUserRequest: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
              maxLength: 255,
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              minLength: 8,
              maxLength: 255,
              pattern:
                '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]',
              example: 'SecurePass123!',
            },
            firstName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'John',
            },
            lastName: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Doe',
            },
            role: {
              type: 'string',
              enum: ['admin', 'client'],
              example: 'client',
            },
            isActive: { type: 'boolean', example: true },
            phone: {
              type: 'string',
              pattern: '^\\+?[\\d\\s\\-\\(\\)]+$',
              maxLength: 20,
              example: '+1 (555) 123-4567',
            },
            dateOfBirth: {
              type: 'string',
              format: 'date',
              example: '1990-01-01',
            },
            address: {
              type: 'object',
              properties: {
                street: {
                  type: 'string',
                  maxLength: 200,
                  example: '123 Main St',
                },
                city: { type: 'string', maxLength: 100, example: 'New York' },
                state: { type: 'string', maxLength: 100, example: 'NY' },
                zipCode: { type: 'string', maxLength: 20, example: '10001' },
                country: { type: 'string', maxLength: 100, example: 'USA' },
              },
            },
          },
        },

        CreateProductRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              example: 'iPhone 15 Pro',
            },
            description: {
              type: 'string',
              minLength: 1,
              maxLength: 1000,
              example: 'Latest iPhone with advanced features',
            },
            price: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 999.99,
            },
            stock: {
              type: 'integer',
              minimum: 0,
              maximum: 1000000,
              default: 0,
              example: 100,
            },
            categoryId: { $ref: '#/components/schemas/UUID' },
            imageUrl: {
              type: 'string',
              format: 'uri',
              maxLength: 500,
              example: 'https://example.com/iphone15.jpg',
            },
            isActive: { type: 'boolean', default: true, example: true },
            sku: {
              type: 'string',
              pattern: '^[A-Z0-9-]+$',
              maxLength: 100,
              example: 'IPHONE15-PRO-256',
            },
            weight: {
              type: 'number',
              minimum: 0,
              maximum: 999.99,
              precision: 2,
              example: 0.5,
            },
            dimensions: {
              type: 'object',
              properties: {
                length: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 15.0,
                },
                width: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 7.5,
                },
                height: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 0.8,
                },
              },
            },
          },
          required: ['name', 'description', 'price'],
        },

        UpdateProductRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 255,
              example: 'iPhone 15 Pro',
            },
            description: {
              type: 'string',
              minLength: 1,
              maxLength: 1000,
              example: 'Latest iPhone with advanced features',
            },
            price: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 999.99,
            },
            stock: {
              type: 'integer',
              minimum: 0,
              maximum: 1000000,
              example: 100,
            },
            categoryId: { $ref: '#/components/schemas/UUID' },
            imageUrl: {
              type: 'string',
              format: 'uri',
              maxLength: 500,
              example: 'https://example.com/iphone15.jpg',
            },
            isActive: { type: 'boolean', example: true },
            sku: {
              type: 'string',
              pattern: '^[A-Z0-9-]+$',
              maxLength: 100,
              example: 'IPHONE15-PRO-256',
            },
            weight: {
              type: 'number',
              minimum: 0,
              maximum: 999.99,
              precision: 2,
              example: 0.5,
            },
            dimensions: {
              type: 'object',
              properties: {
                length: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 15.0,
                },
                width: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 7.5,
                },
                height: {
                  type: 'number',
                  minimum: 0,
                  maximum: 999.99,
                  precision: 2,
                  example: 0.8,
                },
              },
            },
          },
        },

        CreateOrderRequest: {
          type: 'object',
          properties: {
            userId: { $ref: '#/components/schemas/UUID' },
            orderNumber: {
              type: 'string',
              minLength: 1,
              maxLength: 32,
              pattern: '^[A-Z0-9-]+$',
              example: 'ORD-2024-001',
            },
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
              example: 'draft',
            },
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 299.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              default: 'USD',
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Please deliver during business hours',
            },
            orderItems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { $ref: '#/components/schemas/UUID' },
                  quantity: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 1000,
                    example: 2,
                  },
                  unitPrice: {
                    type: 'number',
                    minimum: 0,
                    maximum: 999999.99,
                    format: 'decimal',
                    precision: 2,
                    example: 149.99,
                  },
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
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 299.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              default: 'USD',
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Please deliver during business hours',
            },
            orderItems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { $ref: '#/components/schemas/UUID' },
                  quantity: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 1000,
                    example: 2,
                  },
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
            userId: { $ref: '#/components/schemas/UUID' },
            orderNumber: {
              type: 'string',
              minLength: 1,
              maxLength: 32,
              pattern: '^[A-Z0-9-]+$',
              example: 'ORD-2024-001',
            },
            status: {
              type: 'string',
              enum: ['draft', 'pending', 'paid', 'cancelled'],
              default: 'draft',
              example: 'draft',
            },
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 299.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              default: 'USD',
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Admin created order',
            },
            orderItems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { $ref: '#/components/schemas/UUID' },
                  quantity: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 1000,
                    example: 2,
                  },
                  unitPrice: {
                    type: 'number',
                    minimum: 0,
                    maximum: 999999.99,
                    format: 'decimal',
                    precision: 2,
                    example: 149.99,
                  },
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
              example: 'processing',
            },
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 399.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '456 Oak Ave, Los Angeles, CA 90210',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Updated delivery instructions',
            },
          },
        },

        UpdateOrderClientRequest: {
          type: 'object',
          properties: {
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 399.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '456 Oak Ave, Los Angeles, CA 90210',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Updated delivery instructions',
            },
          },
        },

        UpdateOrderAdminRequest: {
          type: 'object',
          properties: {
            userId: { $ref: '#/components/schemas/UUID' },
            orderNumber: {
              type: 'string',
              minLength: 1,
              maxLength: 32,
              pattern: '^[A-Z0-9-]+$',
              example: 'ORD-2024-001',
            },
            status: {
              type: 'string',
              enum: ['draft', 'pending', 'paid', 'cancelled'],
              example: 'processing',
            },
            totalAmount: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 399.99,
            },
            currency: {
              type: 'string',
              minLength: 1,
              maxLength: 3,
              example: 'USD',
            },
            shippingAddress: {
              type: 'string',
              maxLength: 500,
              example: '456 Oak Ave, Los Angeles, CA 90210',
            },
            billingAddress: {
              type: 'string',
              maxLength: 500,
              example: '123 Main St, New York, NY 10001',
            },
            notes: {
              type: 'string',
              maxLength: 1000,
              example: 'Updated by admin',
            },
          },
        },

        CreateOrderItemRequest: {
          type: 'object',
          properties: {
            productId: { $ref: '#/components/schemas/UUID' },
            quantity: {
              type: 'integer',
              minimum: 1,
              maximum: 1000,
              example: 2,
            },
            unitPrice: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 149.99,
            },
          },
          required: ['productId', 'quantity'],
        },

        UpdateOrderItemRequest: {
          type: 'object',
          properties: {
            quantity: {
              type: 'integer',
              minimum: 1,
              maximum: 1000,
              example: 3,
            },
            unitPrice: {
              type: 'number',
              minimum: 0,
              maximum: 999999.99,
              format: 'decimal',
              precision: 2,
              example: 149.99,
            },
          },
        },

        CreateCategoryRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Electronics',
            },
            description: {
              type: 'string',
              maxLength: 1000,
              example: 'Electronic devices and accessories',
            },
            slug: {
              type: 'string',
              minLength: 1,
              maxLength: 50,
              pattern: '^[a-z0-9-]+$',
              example: 'electronics',
            },
            icon: {
              type: 'string',
              maxLength: 100,
              example: 'fas fa-mobile-alt',
            },
            isActive: { type: 'boolean', default: true, example: true },
            sortOrder: {
              type: 'integer',
              minimum: 0,
              maximum: 9999,
              default: 0,
              example: 1,
            },
            parentId: { $ref: '#/components/schemas/UUID' },
            metaTitle: {
              type: 'string',
              maxLength: 60,
              example: 'Electronics - Best Deals',
            },
            metaDescription: {
              type: 'string',
              maxLength: 160,
              example: 'Find the best deals on electronics and accessories',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              maxLength: 500,
              example: 'https://example.com/electronics.jpg',
            },
          },
          required: ['name'],
        },

        UpdateCategoryRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Electronics',
            },
            description: {
              type: 'string',
              maxLength: 1000,
              example: 'Electronic devices and accessories',
            },
            slug: {
              type: 'string',
              minLength: 1,
              maxLength: 50,
              pattern: '^[a-z0-9-]+$',
              example: 'electronics',
            },
            icon: {
              type: 'string',
              maxLength: 100,
              example: 'fas fa-mobile-alt',
            },
            isActive: { type: 'boolean', example: true },
            sortOrder: {
              type: 'integer',
              minimum: 0,
              maximum: 9999,
              example: 1,
            },
            parentId: { $ref: '#/components/schemas/UUID' },
            metaTitle: {
              type: 'string',
              maxLength: 60,
              example: 'Electronics - Best Deals',
            },
            metaDescription: {
              type: 'string',
              maxLength: 160,
              example: 'Find the best deals on electronics and accessories',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              maxLength: 500,
              example: 'https://example.com/electronics.jpg',
            },
          },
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
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Email is required' },
                  value: { type: 'string', example: '' },
                },
                required: ['field', 'message'],
              },
            },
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
