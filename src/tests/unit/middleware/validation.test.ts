import request from 'supertest';
import express from 'express';
import {
  validateBody,
  validateQuery,
  validateParams,
  validateRequest,
} from '../../../middleware/validation';
import * as Joi from 'joi';

// Create a simple test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  return app;
};

describe('Validation Middleware', () => {
  describe('validateBody', () => {
    const testSchema = Joi.object({
      name: Joi.string().required(),
      age: Joi.number().min(18).required(),
    }).strict();

    it('should pass validation for valid body', async () => {
      const app = createTestApp();
      app.post('/test', validateBody(testSchema), (req, res) => {
        res.json({ success: true, data: req.body });
      });

      const response = await request(app)
        .post('/test')
        .send({ name: 'John', age: 25 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('John');
      expect(response.body.data.age).toBe(25);
    });

    it('should reject invalid body with detailed errors', async () => {
      const app = createTestApp();
      app.post('/test', validateBody(testSchema), (req, res) => {
        res.json({ success: true, data: req.body });
      });

      const response = await request(app)
        .post('/test')
        .send({ name: '', age: 15 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toHaveLength(2);
      expect(response.body.errors[0].field).toBe('name');
      expect(response.body.errors[1].field).toBe('age');
    });

    it('should reject unknown fields when strict mode is enabled', async () => {
      const app = createTestApp();
      app.post('/test', validateBody(testSchema), (req, res) => {
        res.json({ success: true, data: req.body });
      });

      const response = await request(app)
        .post('/test')
        .send({ name: 'John', age: 25, extraField: 'should be rejected' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toHaveLength(1);
      expect(response.body.errors[0].field).toBe('extraField');
    });
  });

  describe('validateQuery', () => {
    const testSchema = Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(10),
      search: Joi.string().optional(),
    }).strict();

    it('should pass validation for valid query parameters', async () => {
      const app = createTestApp();
      app.get('/test', validateQuery(testSchema), (req, res) => {
        res.json({ success: true, data: req.query });
      });

      const response = await request(app)
        .get('/test?page=2&limit=20&search=test')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.page).toBe(2);
      expect(response.body.data.limit).toBe(20);
      expect(response.body.data.search).toBe('test');
    });

    it('should use default values for missing parameters', async () => {
      const app = createTestApp();
      app.get('/test', validateQuery(testSchema), (req, res) => {
        res.json({ success: true, data: req.query });
      });

      const response = await request(app).get('/test').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.page).toBe(1);
      expect(response.body.data.limit).toBe(10);
    });

    it('should reject invalid query parameters', async () => {
      const app = createTestApp();
      app.get('/test', validateQuery(testSchema), (req, res) => {
        res.json({ success: true, data: req.query });
      });

      const response = await request(app)
        .get('/test?page=0&limit=150')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toHaveLength(2);
      expect(response.body.errors[0].field).toBe('page');
      expect(response.body.errors[1].field).toBe('limit');
    });
  });

  describe('validateParams', () => {
    const testSchema = Joi.object({
      id: Joi.string().uuid().required(),
      type: Joi.string().valid('user', 'product').required(),
    }).strict();

    it('should pass validation for valid path parameters', async () => {
      const app = createTestApp();
      app.get('/test/:id/:type', validateParams(testSchema), (req, res) => {
        res.json({ success: true, data: req.params });
      });

      const response = await request(app)
        .get('/test/123e4567-e89b-12d3-a456-426614174000/user')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(
        '123e4567-e89b-12d3-a456-426614174000'
      );
      expect(response.body.data.type).toBe('user');
    });

    it('should reject invalid path parameters', async () => {
      const app = createTestApp();
      app.get('/test/:id/:type', validateParams(testSchema), (req, res) => {
        res.json({ success: true, data: req.params });
      });

      const response = await request(app)
        .get('/test/invalid-id/invalid-type')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toHaveLength(2);
      expect(response.body.errors[0].field).toBe('id');
      expect(response.body.errors[1].field).toBe('type');
    });
  });

  describe('validateRequest', () => {
    const bodySchema = Joi.object({
      name: Joi.string().required(),
      email: Joi.string().email().required(),
    }).strict();

    const querySchema = Joi.object({
      page: Joi.number().integer().min(1).default(1),
    }).strict();

    const paramsSchema = Joi.object({
      id: Joi.string().uuid().required(),
    }).strict();

    it('should validate all parts of the request when all schemas are provided', async () => {
      const app = createTestApp();
      app.post(
        '/test/:id',
        validateRequest({
          body: bodySchema,
          query: querySchema,
          params: paramsSchema,
        }),
        (req, res) => {
          res.json({ success: true, data: req.body });
        }
      );

      const response = await request(app)
        .post('/test/123e4567-e89b-12d3-a456-426614174000?page=2')
        .send({ name: 'John', email: 'john@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should fail validation when any part is invalid', async () => {
      const app = createTestApp();
      app.post(
        '/test/:id',
        validateRequest({
          body: bodySchema,
          query: querySchema,
          params: paramsSchema,
        }),
        (req, res) => {
          res.json({ success: true, data: req.body });
        }
      );

      const response = await request(app)
        .post('/test/invalid-id?page=0')
        .send({ name: '', email: 'invalid-email' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should only validate provided schemas', async () => {
      const app = createTestApp();
      app.post(
        '/test',
        validateRequest({
          body: bodySchema,
        }),
        (req, res) => {
          res.json({ success: true, data: req.body });
        }
      );

      const response = await request(app)
        .post('/test')
        .send({ name: 'John', email: 'john@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Error handling', () => {
    it('should handle validation errors gracefully', async () => {
      const app = createTestApp();
      const schema = Joi.object({
        required: Joi.string().required(),
      }).strict();

      app.post('/test', validateBody(schema), (req, res) => {
        res.json({ success: true });
      });

      const response = await request(app).post('/test').send({}).expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
      expect(Array.isArray(response.body.errors)).toBe(true);
    });

    it('should provide detailed error information', async () => {
      const app = createTestApp();
      const schema = Joi.object({
        email: Joi.string().email().required(),
        age: Joi.number().min(18).required(),
      }).strict();

      app.post('/test', validateBody(schema), (req, res) => {
        res.json({ success: true });
      });

      const response = await request(app)
        .post('/test')
        .send({ email: 'invalid-email', age: 15 })
        .expect(400);

      expect(response.body.errors).toHaveLength(2);
      expect(response.body.errors[0]).toHaveProperty('field');
      expect(response.body.errors[0]).toHaveProperty('message');
      expect(response.body.errors[0]).toHaveProperty('value');
    });
  });

  describe('Edge cases', () => {
    it('should handle empty request body', async () => {
      const app = createTestApp();
      const schema = Joi.object({
        optional: Joi.string().optional(),
      }).strict();

      app.post('/test', validateBody(schema), (req, res) => {
        res.json({ success: true, data: req.body });
      });

      const response = await request(app).post('/test').send({}).expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should handle null and undefined values', async () => {
      const app = createTestApp();
      const schema = Joi.object({
        name: Joi.string().required(),
      }).strict();

      app.post('/test', validateBody(schema), (req, res) => {
        res.json({ success: true });
      });

      const response = await request(app)
        .post('/test')
        .send({ name: null })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle malformed JSON gracefully', async () => {
      const app = createTestApp();
      const schema = Joi.object({
        name: Joi.string().required(),
      }).strict();

      app.post('/test', validateBody(schema), (req, res) => {
        res.json({ success: true });
      });

      // This should be handled by Express's JSON parser, not our validation
      const response = await request(app)
        .post('/test')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      // Express should return a parsing error
      expect(response.status).toBe(400);
    });
  });
});
