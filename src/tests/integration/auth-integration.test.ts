import request from 'supertest';
import app from '../../app';
import jwt from 'jsonwebtoken';

// Mock the products service to avoid database connection issues in tests
jest.mock('../../modules/products/products.service', () => ({
  __esModule: true,
  default: {
    getAllProductsWithPagination: jest.fn().mockResolvedValue({
      data: [
        {
          id: '1',
          name: 'Test Product',
          description: 'A test product',
          price: 29.99,
          stock: 100,
          isActive: true,
        },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    }),
    getProductById: jest.fn().mockResolvedValue({
      id: '123',
      name: 'Test Product',
      description: 'A test product',
      price: 29.99,
      stock: 100,
      isActive: true,
    }),
    createNewProduct: jest.fn().mockResolvedValue({
      id: '1',
      name: 'Test Product',
      description: 'A test product',
      price: 29.99,
      stock: 100,
      isActive: true,
    }),
    updateProductById: jest.fn().mockResolvedValue({
      id: '123',
      name: 'Updated Product',
      description: 'A test product',
      price: 39.99,
      stock: 100,
      isActive: true,
    }),
    softDeleteProductById: jest.fn().mockResolvedValue(true),
  },
}));

const runIntegration = process.env.RUN_INTEGRATION === 'true';
const describeIntegration = runIntegration ? describe : describe.skip;

describeIntegration(
  'Authentication and Authorization Integration Tests',
  () => {
    let adminToken: string;
    let clientToken: string;
    let expiredToken: string;
    let invalidToken: string;

    beforeAll(() => {
      process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
      // Create test tokens
      const adminPayload = {
        sub: 'admin-user-id',
        role: 'admin',
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
        iat: Math.floor(Date.now() / 1000),
      };

      const clientPayload = {
        sub: 'client-user-id',
        role: 'client',
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
        iat: Math.floor(Date.now() / 1000),
      };

      const expiredPayload = {
        sub: 'user-id',
        role: 'admin',
        exp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        iat: Math.floor(Date.now() / 1000) - 7200, // 2 hours ago
      };

      adminToken = jwt.sign(
        adminPayload,
        process.env.JWT_SECRET || 'test-secret'
      );
      clientToken = jwt.sign(
        clientPayload,
        process.env.JWT_SECRET || 'test-secret'
      );
      expiredToken = jwt.sign(
        expiredPayload,
        process.env.JWT_SECRET || 'test-secret'
      );
      invalidToken = 'invalid.jwt.token';
    });

    describe('GET /api/v1/products - List Products', () => {
      it('should return 401 when no token is provided', async () => {
        const response = await request(app).get('/api/v1/products').expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Missing Authorization header' },
        });
      });

      it('should return 401 when token format is invalid', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', 'InvalidFormat token123')
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Invalid token' },
        });
      });

      it('should return 401 when token is expired', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', `Bearer ${expiredToken}`)
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Token expired' },
        });
      });

      it('should return 401 when token is invalid', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', `Bearer ${invalidToken}`)
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Invalid token' },
        });
      });

      it('should allow access for admin users', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Products retrieved successfully.');
      });

      it('should allow access for client users', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', `Bearer ${clientToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Products retrieved successfully.');
      });
    });

    describe('GET /api/v1/products/:id - Get Product by ID', () => {
      it('should return 401 when no token is provided', async () => {
        const response = await request(app)
          .get('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Missing Authorization header' },
        });
      });

      it('should allow access for admin users', async () => {
        const response = await request(app)
          .get('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Product retrieved successfully.');
      });

      it('should allow access for client users', async () => {
        const response = await request(app)
          .get('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .set('Authorization', `Bearer ${clientToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Product retrieved successfully.');
      });
    });

    describe('POST /api/v1/products - Create Product (Admin Only)', () => {
      const validProductData = {
        name: 'Test Product',
        description: 'A test product',
        price: 29.99,
        stock: 100,

        imageUrl: 'https://example.com/image.jpg',
        isActive: true,
      };

      it('should return 401 when no token is provided', async () => {
        const response = await request(app)
          .post('/api/v1/products')
          .send(validProductData)
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Missing Authorization header' },
        });
      });

      it('should return 403 when client user tries to create product', async () => {
        const response = await request(app)
          .post('/api/v1/products')
          .set('Authorization', `Bearer ${clientToken}`)
          .send(validProductData)
          .expect(403);

        expect(response.body).toEqual({
          success: false,
          message: 'Access forbidden.',
          data: { error: 'Access denied. Required roles: admin' },
        });
      });

      it('should allow admin users to create products', async () => {
        const response = await request(app)
          .post('/api/v1/products')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(validProductData)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Product created successfully.');
      });
    });

    describe('PUT /api/v1/products/:id - Update Product (Admin Only)', () => {
      const updateData = {
        name: 'Updated Product',
        price: 39.99,
      };

      it('should return 401 when no token is provided', async () => {
        const response = await request(app)
          .put('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .send(updateData)
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Missing Authorization header' },
        });
      });

      it('should return 403 when client user tries to update product', async () => {
        const response = await request(app)
          .put('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .set('Authorization', `Bearer ${clientToken}`)
          .send(updateData)
          .expect(403);

        expect(response.body).toEqual({
          success: false,
          message: 'Access forbidden.',
          data: { error: 'Access denied. Required roles: admin' },
        });
      });

      it('should allow admin users to update products', async () => {
        const response = await request(app)
          .put('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(updateData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Product updated successfully.');
      });
    });

    describe('DELETE /api/v1/products/:id - Delete Product (Admin Only)', () => {
      it('should return 401 when no token is provided', async () => {
        const response = await request(app)
          .delete('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Missing Authorization header' },
        });
      });

      it('should return 403 when client user tries to delete product', async () => {
        const response = await request(app)
          .delete('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .set('Authorization', `Bearer ${clientToken}`)
          .expect(403);

        expect(response.body).toEqual({
          success: false,
          message: 'Access forbidden.',
          data: { error: 'Access denied. Required roles: admin' },
        });
      });

      it('should allow admin users to delete products', async () => {
        const response = await request(app)
          .delete('/api/v1/products/123e4567-e89b-12d3-a456-426614174000')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Product deleted successfully.');
      });
    });

    describe('GET /api/v1/admin/products - Admin Only Products List', () => {
      it('should return 401 when no token is provided', async () => {
        const response = await request(app)
          .get('/api/v1/admin/products')
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Missing Authorization header' },
        });
      });

      it('should return 403 when client user tries to access admin endpoint', async () => {
        const response = await request(app)
          .get('/api/v1/admin/products')
          .set('Authorization', `Bearer ${clientToken}`)
          .expect(403);

        expect(response.body).toEqual({
          success: false,
          message: 'Access forbidden.',
          data: { error: 'Access denied. Required roles: admin' },
        });
      });

      it('should allow admin users to access admin endpoint', async () => {
        const response = await request(app)
          .get('/api/v1/admin/products')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Products retrieved successfully.');
      });
    });

    describe('Token Validation Edge Cases', () => {
      it('should handle malformed Bearer token', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', 'Bearer')
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Invalid token' },
        });
      });

      it('should handle Bearer token with only whitespace', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', 'Bearer   ')
          .expect(401);

        expect(response.body).toEqual({
          success: false,
          message: 'Unauthorized access.',
          data: { error: 'Invalid token' },
        });
      });

      it('should handle case-insensitive Bearer prefix', async () => {
        const response = await request(app)
          .get('/api/v1/products')
          .set('Authorization', `bearer ${adminToken}`)
          .expect(200);

        expect(response.body.success).toBe(true);
      });
    });
  }
);
