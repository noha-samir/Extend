# E-commerce API Documentation

## Overview

This is a complete eCommerce API built with Node.js, TypeScript, and Sequelize ORM. The API provides endpoints for managing products, orders, and users with role-based access control.

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

The API uses JWT (JSON Web Token) authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### Products

#### 1. Get All Products

- **URL**: `GET /products`
- **Description**: Retrieve a paginated list of all active products
- **Authentication**: Not required (public endpoint)
- **Parameters**:
  - `page` (query, optional): Page number (default: 1)
  - `limit` (query, optional): Items per page (default: 10, max: 100)
  - `category` (query, optional): Filter by category
  - `minPrice` (query, optional): Minimum price filter
  - `maxPrice` (query, optional): Maximum price filter
  - `search` (query, optional): Search by name or description
- **Returns**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "uuid",
        "name": "Product Name",
        "description": "Product description",
        "price": 99.99,
        "stock": 50,
        "category": "Electronics",
        "imageUrl": "https://example.com/image.jpg",
        "isActive": true,
        "createdAt": "2024-01-01T12:00:00.000Z",
        "updatedAt": "2024-01-01T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
  ```

#### 2. Get Product by ID

- **URL**: `GET /products/{id}`
- **Description**: Retrieve a specific product by its ID
- **Authentication**: Not required (public endpoint)
- **Parameters**:
  - `id` (path, required): Product UUID
- **Returns**:
  ```json
  {
    "success": true,
    "data": {
      "id": "uuid",
      "name": "Product Name",
      "description": "Product description",
      "price": 99.99,
      "stock": 50,
      "category": "Electronics",
      "imageUrl": "https://example.com/image.jpg",
      "isActive": true,
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
  ```

#### 3. Create Product (Admin)

- **URL**: `POST /admin/products`
- **Description**: Create a new product
- **Authentication**: Required (Admin role)
- **Request Body**:
  ```json
  {
    "name": "Product Name",
    "description": "Product description",
    "price": 99.99,
    "stock": 50,
    "category": "Electronics",
    "imageUrl": "https://example.com/image.jpg",
    "isActive": true
  }
  ```
- **Required Fields**: `name`, `description`, `price`
- **Returns**:
  ```json
  {
    "success": true,
    "data": {
      "id": "uuid",
      "name": "Product Name",
      "description": "Product description",
      "price": 99.99,
      "stock": 50,
      "category": "Electronics",
      "imageUrl": "https://example.com/image.jpg",
      "isActive": true,
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
  ```

#### 4. Update Product (Admin)

- **URL**: `PATCH /admin/products/{id}`
- **Description**: Update an existing product
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Product UUID
- **Request Body**: Any combination of product fields
- **Returns**: Updated product object

#### 5. Delete Product (Admin)

- **URL**: `DELETE /admin/products/{id}`
- **Description**: Soft delete a product
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Product UUID
- **Returns**:
  ```json
  {
    "success": true,
    "message": "Product deleted successfully"
  }
  ```

#### 6. Restore Product (Admin)

- **URL**: `POST /admin/products/{id}/restore`
- **Description**: Restore a soft deleted product
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Product UUID
- **Returns**: Restored product object

### Orders (Client)

#### 1. Create Order

- **URL**: `POST /orders`
- **Description**: Create a new order for the authenticated client
- **Authentication**: Required (Client role)
- **Request Body**:
  ```json
  {
    "total": 299.99,
    "currency": "USD"
  }
  ```
- **Required Fields**: `total`
- **Returns**: Created order object

#### 2. Get All Orders (Client)

- **URL**: `GET /orders`
- **Description**: Retrieve orders for the authenticated client
- **Authentication**: Required (Client role)
- **Parameters**:
  - `page` (query, optional): Page number
  - `limit` (query, optional): Items per page
  - `status` (query, optional): Filter by status
- **Returns**: Paginated list of client's orders

#### 3. Get Order by ID (Client)

- **URL**: `GET /orders/{id}`
- **Description**: Retrieve a specific order
- **Authentication**: Required (Client role)
- **Parameters**:
  - `id` (path, required): Order UUID
- **Returns**: Order object (only if it belongs to the authenticated client)

#### 4. Update Order (Client)

- **URL**: `PATCH /orders/{id}`
- **Description**: Update an existing order
- **Authentication**: Required (Client role)
- **Parameters**:
  - `id` (path, required): Order UUID
- **Request Body**: Any combination of order fields
- **Returns**: Updated order object

### Orders (Admin)

#### 1. Create Order (Admin)

- **URL**: `POST /admin/orders`
- **Description**: Create a new order on behalf of any user
- **Authentication**: Required (Admin role)
- **Request Body**:
  ```json
  {
    "userId": "user-uuid",
    "number": "ORD-2024-001",
    "total": 299.99,
    "currency": "USD",
    "status": "pending"
  }
  ```
- **Required Fields**: `userId`, `number`, `total`
- **Returns**: Created order object

#### 2. Get All Orders (Admin)

- **URL**: `GET /admin/orders`
- **Description**: Retrieve all orders in the system
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `page` (query, optional): Page number
  - `limit` (query, optional): Items per page
  - `status` (query, optional): Filter by status
  - `userId` (query, optional): Filter by user ID
- **Returns**: Paginated list of all orders

#### 3. Get Order by ID (Admin)

- **URL**: `GET /admin/orders/{id}`
- **Description**: Retrieve any order by ID
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Order UUID
- **Returns**: Order object

#### 4. Update Order (Admin)

- **URL**: `PATCH /admin/orders/{id}`
- **Description**: Update any order
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Order UUID
- **Request Body**: Any combination of order fields
- **Returns**: Updated order object

#### 5. Delete Order (Admin)

- **URL**: `DELETE /admin/orders/{id}`
- **Description**: Soft delete an order
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Order UUID
- **Returns**: Success message

#### 6. Restore Order (Admin)

- **URL**: `POST /admin/orders/{id}/restore`
- **Description**: Restore a soft deleted order
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): Order UUID
- **Returns**: Restored order object

### Users (Admin)

#### 1. Create User

- **URL**: `POST /admin/users`
- **Description**: Create a new user
- **Authentication**: Required (Admin role)
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "role": "client",
    "isActive": true
  }
  ```
- **Required Fields**: `email`, `password`, `firstName`, `lastName`
- **Returns**: Created user object (password excluded)

#### 2. Get All Users

- **URL**: `GET /admin/users`
- **Description**: Retrieve all users in the system
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `page` (query, optional): Page number
  - `limit` (query, optional): Items per page
  - `role` (query, optional): Filter by role
  - `isActive` (query, optional): Filter by active status
  - `search` (query, optional): Search by email, firstName, or lastName
- **Returns**: Paginated list of users (passwords excluded)

#### 3. Get User by ID

- **URL**: `GET /admin/users/{id}`
- **Description**: Retrieve a specific user
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): User UUID
- **Returns**: User object (password excluded)

#### 4. Update User

- **URL**: `PATCH /admin/users/{id}`
- **Description**: Update an existing user
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): User UUID
- **Request Body**: Any combination of user fields
- **Returns**: Updated user object (password excluded)

#### 5. Delete User

- **URL**: `DELETE /admin/users/{id}`
- **Description**: Soft delete a user
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): User UUID
- **Returns**: Success message

#### 6. Restore User

- **URL**: `POST /admin/users/{id}/restore`
- **Description**: Restore a soft deleted user
- **Authentication**: Required (Admin role)
- **Parameters**:
  - `id` (path, required): User UUID
- **Returns**: Restored user object (password excluded)

### Health Check

#### 1. Health Check

- **URL**: `GET /health`
- **Description**: Check if the API is running and healthy
- **Authentication**: Not required
- **Returns**:
  ```json
  {
    "status": "OK",
    "timestamp": "2024-01-01T12:00:00.000Z"
  }
  ```

## Data Models

### User Model

```typescript
interface User {
  id: string; // UUID
  email: string; // Email address (unique)
  password: string; // Hashed password
  firstName: string; // First name
  lastName: string; // Last name
  role: 'admin' | 'client'; // User role
  isActive: boolean; // Active status
  createdAt: Date; // Creation timestamp
  updatedAt: Date; // Last update timestamp
  deletedAt?: Date; // Soft delete timestamp
}
```

### Product Model

```typescript
interface Product {
  id: string; // UUID
  name: string; // Product name
  description: string; // Product description
  price: number; // Product price
  stock: number; // Available stock
  imageUrl?: string; // Product image URL
  category?: string; // Product category
  isActive: boolean; // Active status
  createdAt: Date; // Creation timestamp
  updatedAt: Date; // Last update timestamp
  deletedAt?: Date; // Soft delete timestamp
}
```

### Order Model

```typescript
interface Order {
  id: string; // UUID
  userId: string; // User ID (foreign key)
  number: string; // Order number
  status: 'draft' | 'pending' | 'paid' | 'cancelled'; // Order status
  total: number; // Order total
  currency: string; // Order currency
  createdAt: Date; // Creation timestamp
  updatedAt: Date; // Last update timestamp
  deletedAt?: Date; // Soft delete timestamp
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "message": "Error description",
  "success": false
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `410` - Gone (resource was deleted)
- `413` - Payload Too Large
- `429` - Too Many Requests (rate limiting)
- `500` - Internal Server Error

## Pagination

List endpoints support pagination with the following parameters:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

Response includes pagination metadata:

```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

## Security Features

1. **JWT Authentication**: Secure token-based authentication
2. **Role-Based Access Control**: Admin and client roles with different permissions
3. **Input Validation**: Comprehensive request validation using Joi
4. **SQL Injection Protection**: Parameterized queries with Sequelize
5. **XSS Protection**: Input sanitization and security headers
6. **Rate Limiting**: Protection against abuse
7. **CORS**: Configurable cross-origin resource sharing
8. **Helmet**: Security headers middleware
9. **Soft Deletes**: Data preservation with soft delete functionality

## Rate Limiting

The API implements rate limiting to prevent abuse. Limits are applied per IP address and endpoint.

## CORS Configuration

CORS is configured to allow requests from localhost development servers:

```javascript
{
  origin: [/^http:\/\/localhost:\d+$/],
  credentials: true
}
```

## Swagger Documentation

Interactive API documentation is available at:

```
http://localhost:3000/docs
```

## Testing

The API includes comprehensive test suites:

- Unit tests for controllers, services, and utilities
- Integration tests for API endpoints
- Security tests for authentication and authorization

Run tests with:

```bash
npm test
```

## Environment Variables

Required environment variables:

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-jwt-secret
DATABASE_URL=your-database-url
SWAGGER_SERVER=http://localhost:3000
```

## Database Migrations

Run database migrations:

```bash
npm run migrate
```

## Database Seeders

Seed the database with sample data:

```bash
npm run seed
```

## Development

Start the development server:

```bash
npm run dev
```

## Production

Build and start the production server:

```bash
npm run build
npm start
```

## Docker

Run with Docker:

```bash
docker-compose up
```

## Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation
4. Ensure all tests pass
5. Submit a pull request

## License

This project is licensed under the MIT License.
