import request from 'supertest';
import app from '../../app';
import {
  createTestUser,
  createTestProduct,
  createTestOrder,
} from '../helpers/test-helpers';
import { Order, User, Product } from '../../database/models';

describe('Orders API Validation Integration Tests', () => {
  let testUser: User;
  let testProduct: Product;
  let testOrder: Order;
  let authToken: string;

  beforeAll(async () => {
    // Create test data
    testUser = await createTestUser();
    testProduct = await createTestProduct();
    testOrder = await createTestOrder(testUser.id);

    // Get auth token
    const loginResponse = await request(app).post('/api/v1/auth/login').send({
      email: testUser.email,
      password: 'TestPass123!',
    });

    authToken = loginResponse.body.data.token;
  });

  afterAll(async () => {
    // Clean up test data
    await Order.destroy({ where: { id: testOrder.id } });
    await Product.destroy({ where: { id: testProduct.id } });
    await User.destroy({ where: { id: testUser.id } });
  });

  describe('POST /api/v1/orders - Create Order (Client)', () => {
    it('should create order with valid data', async () => {
      const validOrderData = {
        totalAmount: 299.99,
        currency: 'USD',
        shippingAddress: '123 Main St, New York, NY 10001',
        billingAddress: '123 Main St, New York, NY 10001',
        notes: 'Please deliver during business hours',
        orderItems: [
          {
            productId: testProduct.id,
            quantity: 2,
          },
        ],
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validOrderData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalAmount).toBe(299.99);
      expect(response.body.data.currency).toBe('USD');
      expect(response.body.data.orderItems).toHaveLength(1);
    });

    it('should reject order with missing required fields', async () => {
      const invalidOrderData = {
        currency: 'USD',
        shippingAddress: '123 Main St, New York, NY 10001',
        // Missing totalAmount and orderItems
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toHaveLength(2);
      expect(
        response.body.errors.some((e: any) => e.field === 'totalAmount')
      ).toBe(true);
      expect(
        response.body.errors.some((e: any) => e.field === 'orderItems')
      ).toBe(true);
    });

    it('should reject order with invalid totalAmount', async () => {
      const invalidOrderData = {
        totalAmount: -100, // Negative amount
        currency: 'USD',
        orderItems: [
          {
            productId: testProduct.id,
            quantity: 2,
          },
        ],
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'totalAmount')
      ).toBe(true);
    });

    it('should reject order with invalid currency', async () => {
      const invalidOrderData = {
        totalAmount: 299.99,
        currency: 'INVALID', // Invalid currency code
        orderItems: [
          {
            productId: testProduct.id,
            quantity: 2,
          },
        ],
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'currency')
      ).toBe(true);
    });

    it('should reject order with invalid orderItems', async () => {
      const invalidOrderData = {
        totalAmount: 299.99,
        currency: 'USD',
        orderItems: [
          {
            productId: 'invalid-uuid', // Invalid UUID
            quantity: 0, // Invalid quantity
          },
        ],
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some(
          (e: any) => e.field === 'orderItems.0.productId'
        )
      ).toBe(true);
      expect(
        response.body.errors.some(
          (e: any) => e.field === 'orderItems.0.quantity'
        )
      ).toBe(true);
    });

    it('should reject order with unknown fields', async () => {
      const invalidOrderData = {
        totalAmount: 299.99,
        currency: 'USD',
        orderItems: [
          {
            productId: testProduct.id,
            quantity: 2,
          },
        ],
        unknownField: 'should be rejected', // Unknown field
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'unknownField')
      ).toBe(true);
    });

    it('should reject order with empty orderItems array', async () => {
      const invalidOrderData = {
        totalAmount: 299.99,
        currency: 'USD',
        orderItems: [], // Empty array
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'orderItems')
      ).toBe(true);
    });
  });

  describe('PATCH /api/v1/orders/:id - Update Order (Client)', () => {
    it('should update order with valid data', async () => {
      const validUpdateData = {
        totalAmount: 399.99,
        shippingAddress: '456 Oak Ave, Los Angeles, CA 90210',
        notes: 'Updated delivery instructions',
      };

      const response = await request(app)
        .patch(`/api/v1/orders/${testOrder.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(validUpdateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalAmount).toBe(399.99);
      expect(response.body.data.shippingAddress).toBe(
        '456 Oak Ave, Los Angeles, CA 90210'
      );
    });

    it('should reject update with invalid totalAmount', async () => {
      const invalidUpdateData = {
        totalAmount: -50, // Negative amount
      };

      const response = await request(app)
        .patch(`/api/v1/orders/${testOrder.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidUpdateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'totalAmount')
      ).toBe(true);
    });

    it('should reject update with invalid status', async () => {
      const invalidUpdateData = {
        status: 'invalid-status', // Invalid status
      };

      const response = await request(app)
        .patch(`/api/v1/orders/${testOrder.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidUpdateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'status')).toBe(
        true
      );
    });

    it('should reject update with too long notes', async () => {
      const invalidUpdateData = {
        notes: 'a'.repeat(1001), // Too long notes
      };

      const response = await request(app)
        .patch(`/api/v1/orders/${testOrder.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidUpdateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'notes')).toBe(
        true
      );
    });
  });

  describe('GET /api/v1/orders - List Orders (Client)', () => {
    it('should list orders with valid query parameters', async () => {
      const response = await request(app)
        .get('/api/v1/orders?page=1&limit=10&status=draft')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });

    it('should reject invalid page parameter', async () => {
      const response = await request(app)
        .get('/api/v1/orders?page=0') // Invalid page
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'page')).toBe(
        true
      );
    });

    it('should reject invalid limit parameter', async () => {
      const response = await request(app)
        .get('/api/v1/orders?limit=150') // Invalid limit
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'field')).toBe(
        true
      );
    });

    it('should reject invalid status parameter', async () => {
      const response = await request(app)
        .get('/api/v1/orders?status=invalid-status') // Invalid status
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'status')).toBe(
        true
      );
    });

    it('should reject invalid sortBy parameter', async () => {
      const response = await request(app)
        .get('/api/v1/orders?sortBy=invalid-field') // Invalid sort field
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'sortBy')).toBe(
        true
      );
    });

    it('should reject invalid sortOrder parameter', async () => {
      const response = await request(app)
        .get('/api/v1/orders?sortOrder=invalid') // Invalid sort order
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'sortOrder')
      ).toBe(true);
    });
  });

  describe('GET /api/v1/orders/:id - Get Order (Client)', () => {
    it('should get order with valid ID', async () => {
      const response = await request(app)
        .get(`/api/v1/orders/${testOrder.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testOrder.id);
    });

    it('should reject invalid UUID format', async () => {
      const response = await request(app)
        .get('/api/v1/orders/invalid-uuid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.some((e: any) => e.field === 'id')).toBe(
        true
      );
    });

    it('should reject missing ID parameter', async () => {
      const response = await request(app)
        .get('/api/v1/orders/')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404); // Route not found

      // This should be a 404, not a validation error
      expect(response.status).toBe(404);
    });
  });

  describe('Admin Endpoints Validation', () => {
    let adminUser: User;
    let adminToken: string;

    beforeAll(async () => {
      // Create admin user
      adminUser = await createTestUser({ role: 'admin' });

      const loginResponse = await request(app).post('/api/v1/auth/login').send({
        email: adminUser.email,
        password: 'TestPass123!',
      });

      adminToken = loginResponse.body.data.token;
    });

    afterAll(async () => {
      await User.destroy({ where: { id: adminUser.id } });
    });

    describe('POST /api/v1/admin/orders - Create Order (Admin)', () => {
      it('should create order with valid admin data', async () => {
        const validAdminOrderData = {
          userId: testUser.id,
          number: 'ORD-ADMIN-001',
          total: 299.99,
          currency: 'USD',
          status: 'pending',
          orderItems: [
            {
              productId: testProduct.id,
              quantity: 2,
            },
          ],
        };

        const response = await request(app)
          .post('/api/v1/admin/orders')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(validAdminOrderData)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.number).toBe('ORD-ADMIN-001');
      });

      it('should reject admin order with invalid order number format', async () => {
        const invalidAdminOrderData = {
          userId: testUser.id,
          number: 'invalid order number', // Invalid format
          total: 299.99,
          currency: 'USD',
          orderItems: [
            {
              productId: testProduct.id,
              quantity: 2,
            },
          ],
        };

        const response = await request(app)
          .post('/api/v1/admin/orders')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(invalidAdminOrderData)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(
          response.body.errors.some((e: any) => e.field === 'number')
        ).toBe(true);
      });

      it('should reject admin order with invalid status', async () => {
        const invalidAdminOrderData = {
          userId: testUser.id,
          number: 'ORD-ADMIN-001',
          total: 299.99,
          currency: 'USD',
          status: 'invalid-status', // Invalid status
          orderItems: [
            {
              productId: testProduct.id,
              quantity: 2,
            },
          ],
        };

        const response = await request(app)
          .post('/api/v1/admin/orders')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(invalidAdminOrderData)
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(
          response.body.errors.some((e: any) => e.field === 'status')
        ).toBe(true);
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed JSON gracefully', async () => {
      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      // This should be handled by Express's JSON parser
      expect(response.status).toBe(400);
    });

    it('should handle empty request body', async () => {
      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'totalAmount')
      ).toBe(true);
      expect(
        response.body.errors.some((e: any) => e.field === 'orderItems')
      ).toBe(true);
    });

    it('should handle null and undefined values', async () => {
      const invalidOrderData = {
        totalAmount: null,
        currency: undefined,
        orderItems: null,
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should handle extremely long string values', async () => {
      const invalidOrderData = {
        totalAmount: 299.99,
        currency: 'USD',
        shippingAddress: 'a'.repeat(501), // Too long
        notes: 'b'.repeat(1001), // Too long
        orderItems: [
          {
            productId: testProduct.id,
            quantity: 2,
          },
        ],
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(
        response.body.errors.some((e: any) => e.field === 'shippingAddress')
      ).toBe(true);
      expect(response.body.errors.some((e: any) => e.field === 'notes')).toBe(
        true
      );
    });

    it('should handle invalid data types', async () => {
      const invalidOrderData = {
        totalAmount: 'not-a-number', // String instead of number
        currency: 123, // Number instead of string
        orderItems: 'not-an-array', // String instead of array
      };

      const response = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrderData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });
  });
});
