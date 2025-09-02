# E-commerce API Documentation

## Overview

This document provides comprehensive documentation for the E-commerce API, organized into two main categories:

- **Admin APIs**: Endpoints restricted to admin users only
- **Client APIs**: Endpoints available to clients (and optionally admins)

## Base URL

- **Development**: `http://localhost:3000`
- **Production**: `https://api.ecommerce.com`

## API Version

All endpoints are prefixed with `/api/v1`

## Authentication

The API uses JWT (JSON Web Token) authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## API Organization

### 1. Admin APIs

All endpoints in this section require admin authentication and authorization.

#### Users Management

- `POST /api/v1/admin/users` - Create new user
- `GET /api/v1/admin/users` - Get all users with pagination and filters
- `GET /api/v1/admin/users/:id` - Get user by ID
- `PATCH /api/v1/admin/users/:id` - Update user
- `DELETE /api/v1/admin/users/:id` - Soft delete user
- `POST /api/v1/admin/users/:id/restore` - Restore deleted user

#### Products Management

- `POST /api/v1/products` - Create new product
- `PUT /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Soft delete product
- `GET /api/v1/admin/products` - Get all products (including inactive)

#### Orders Management

- `POST /api/v1/admin/orders` - Create order on behalf of any user
- `GET /api/v1/admin/orders` - Get all orders with pagination and filters
- `GET /api/v1/admin/orders/:id` - Get any order by ID
- `PATCH /api/v1/admin/orders/:id` - Update any order
- `DELETE /api/v1/admin/orders/:id` - Soft delete order
- `POST /api/v1/admin/orders/:id/restore` - Restore deleted order

#### Categories Management

- `GET /api/v1/admin/categories` - Get all categories with enhanced pagination
- `POST /api/v1/admin/categories` - Create new category
- `GET /api/v1/admin/categories/:id` - Get category by ID
- `PUT /api/v1/admin/categories/:id` - Update category
- `DELETE /api/v1/admin/categories/:id` - Soft delete category
- `PATCH /api/v1/admin/categories/:id/restore` - Restore deleted category

### 2. Client APIs

All endpoints in this section are available to authenticated clients and admins.

#### Authentication

- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/profile` - Get user profile
- `PATCH /api/v1/auth/profile` - Update user profile

#### Products Catalog

- `GET /api/v1/products` - Get all active products with filters
- `GET /api/v1/products/:id` - Get product details by ID

#### Orders (Client)

- `POST /api/v1/orders` - Create new order for authenticated client
- `GET /api/v1/orders` - Get client's orders with pagination
- `GET /api/v1/orders/:id` - Get client's order by ID
- `PATCH /api/v1/orders/:id` - Update client's order

#### Categories (Client)

- `GET /api/v1/categories/active` - Get all active categories
- `GET /api/v1/categories/search` - Search categories with pagination
- `GET /api/v1/categories/:slug` - Get category by slug

#### System

- `GET /health` - Health check endpoint

## Common Parameters

### Pagination

- `page` (integer, default: 1) - Page number
- `limit` (integer, default: 10, max: 100) - Items per page

### Sorting

- `sortBy` (string) - Field to sort by
- `sortOrder` (string, enum: asc, desc, default: desc) - Sort order

### Filtering

- `search` (string) - Search query
- `isActive` (boolean) - Filter by active status
- `role` (string, enum: admin, client) - Filter by user role
- `status` (string) - Filter by order status
- `category` (string) - Filter by category
- `minPrice` (number) - Minimum price filter
- `maxPrice` (number) - Maximum price filter

## Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error information"
}
```

## Status Codes

- `200` - OK (Success)
- `201` - Created
- `400` - Bad Request (Validation error)
- `401` - Unauthorized (Authentication required)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

The API implements rate limiting to prevent abuse. Limits are applied per IP address and user account.

## Error Handling

The API provides detailed error messages and appropriate HTTP status codes for different types of errors:

- **Validation Errors**: 400 Bad Request with field-specific error messages
- **Authentication Errors**: 401 Unauthorized for missing/invalid tokens
- **Authorization Errors**: 403 Forbidden for insufficient permissions
- **Not Found Errors**: 404 for resources that don't exist
- **Server Errors**: 500 for unexpected server issues

## Examples

### Creating a New Product (Admin)

```bash
curl -X POST http://localhost:3000/api/v1/products \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 15 Pro",
    "description": "Latest iPhone model",
    "price": 999.99,
    "stock": 50,
    "category": "Electronics",
    "isActive": true
  }'
```

### Getting Products (Client)

```bash
curl -X GET "http://localhost:3000/api/v1/products?page=1&limit=10&category=Electronics" \
  -H "Authorization: Bearer <client-token>"
```

### Creating an Order (Client)

```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Authorization: Bearer <client-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "totalAmount": 299.99,
    "currency": "USD",
    "shippingAddress": "123 Main St, New York, NY 10001",
    "orderItems": [
      {
        "productId": "product-uuid",
        "quantity": 2
      }
    ]
  }'
```

## Testing

### Swagger Documentation

Interactive API documentation is available at `/docs` when running the application.

### Postman Collection

A comprehensive Postman collection is available at `docs/postman/collection.json` with all endpoints organized by Admin APIs and Client APIs.

## Security

- All sensitive endpoints require authentication
- JWT tokens expire after 24 hours
- Role-based access control (RBAC) is implemented
- Input validation is enforced on all endpoints
- SQL injection protection through parameterized queries
- XSS protection through input sanitization

## Support

For API support and questions, contact:

- Email: support@ecommerce.com
- Documentation: Available at `/docs` endpoint
- Issues: Report via project repository
