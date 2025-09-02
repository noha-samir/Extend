# Authentication and Authorization Implementation

This document describes the comprehensive authentication and authorization system implemented for the [RESOURCE_NAME] APIs in this project.

## Overview

The system implements JWT-based authentication with role-based access control (RBAC) for two user types:

- **Admin**: Full access to all endpoints
- **Client**: Limited access to read-only and specific endpoints

## Architecture

### Middleware Components

#### 1. Authentication Middleware (`src/middleware/auth.ts`)

**Functions:**

- `authenticate(req, res, next)`: Main authentication function
- `auth(required)`: Backward-compatible wrapper function

**Features:**

- Validates JWT tokens from Authorization header
- Checks token expiration
- Attaches user information to `req.user`
- Handles various error scenarios gracefully

**Error Responses:**

- **401 Unauthorized**: Missing/invalid/expired token
- **500 Internal Server Error**: Unexpected authentication errors

#### 2. Authorization Middleware (`src/middleware/rbac.ts`)

**Functions:**

- `authorize(roles[])`: Main authorization function
- `requireRole(role)`: Single role requirement (backward compatibility)
- `requireAnyRole(roles[])`: Multiple role requirement (backward compatibility)

**Features:**

- Checks if authenticated user has required roles
- Supports single or multiple role requirements
- Provides clear error messages with required roles

**Error Responses:**

- **401 Unauthorized**: User not authenticated
- **403 Forbidden**: Insufficient permissions

## API Endpoints and Access Control

### Products Module

| Endpoint                 | Method | Authentication | Authorization         | Description                            |
| ------------------------ | ------ | -------------- | --------------------- | -------------------------------------- |
| `/api/v1/products`       | GET    | ✅ Required    | `["client", "admin"]` | List all active products               |
| `/api/v1/products/:id`   | GET    | ✅ Required    | `["client", "admin"]` | Get product by ID                      |
| `/api/v1/products`       | POST   | ✅ Required    | `["admin"]`           | Create new product                     |
| `/api/v1/products/:id`   | PUT    | ✅ Required    | `["admin"]`           | Update product                         |
| `/api/v1/products/:id`   | DELETE | ✅ Required    | `["admin"]`           | Delete product                         |
| `/api/v1/admin/products` | GET    | ✅ Required    | `["admin"]`           | List all products (including inactive) |

### Access Control Examples

```typescript
// Public endpoint (no authentication required)
app.get('/health', healthController.check);

// Client and Admin access
app.get(
  '/products',
  authenticate,
  authorize(['client', 'admin']),
  productController.list
);

// Admin only access
app.post(
  '/products',
  authenticate,
  authorize(['admin']),
  productController.create
);
```

## JWT Token Structure

### Payload

```json
{
  "sub": "user-id",
  "role": "admin|client",
  "exp": 1640995200,
  "iat": 1640991600
}
```

### Required Environment Variables

```bash
JWT_SECRET=your-secret-key-here
```

## Error Handling

### Authentication Errors (401)

```json
{
  "success": false,
  "message": "Unauthorized access.",
  "error": "Missing Authorization header"
}
```

### Authorization Errors (403)

```json
{
  "success": false,
  "message": "Access forbidden.",
  "error": "Access denied. Required roles: admin"
}
```

### Validation Errors (400)

```json
{
  "success": false,
  "message": "Invalid request data.",
  "error": "Name is required"
}
```

## Response Format

### Success Response

```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": [...],
  "pagination": {...}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message from constants",
  "error": "Detailed error description"
}
```

## Testing

### Unit Tests

- **Authentication Middleware**: `src/tests/unit/middleware/auth.middleware.test.ts`
- **Authorization Middleware**: `src/tests/unit/middleware/rbac.middleware.test.ts`
- **Product Controller**: `src/tests/unit/products/products.controller.test.ts`

### Integration Tests

- **Auth Integration**: `src/tests/integration/auth-integration.test.ts`

### Test Coverage

- Missing/invalid/expired tokens
- Access denied due to role mismatch
- Successful access for correct roles
- Edge cases and error scenarios

## Usage Examples

### Frontend Integration

```javascript
// Setting Authorization header
const token = 'your-jwt-token';
const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
};

// Making authenticated request
fetch('/api/v1/products', {
  headers: headers,
})
  .then(response => response.json())
  .then(data => console.log(data));
```

### Backend Integration

```typescript
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

// Apply to routes
router.get(
  '/protected',
  authenticate,
  authorize(['admin']),
  controller.handler
);

// Access user info in controller
export const handler = (req: Request, res: Response) => {
  const userId = req.user?.id;
  const userRole = req.user?.role;
  // ... business logic
};
```

## Security Features

1. **JWT Token Validation**: Verifies token signature and expiration
2. **Role-Based Access Control**: Granular permission management
3. **Secure Headers**: Uses Bearer token authentication
4. **Error Handling**: Prevents information leakage in error messages
5. **Input Validation**: Joi schemas for request validation
6. **Consistent Responses**: Standardized error and success formats

## Best Practices

1. **Always use HTTPS in production**
2. **Set appropriate JWT expiration times**
3. **Use strong JWT secrets**
4. **Implement rate limiting for authentication endpoints**
5. **Log authentication failures for security monitoring**
6. **Regularly rotate JWT secrets**
7. **Validate all user inputs**

## Migration from Previous Version

The new implementation maintains backward compatibility:

```typescript
// Old way (still works)
app.get('/products', auth(true), requireRole('admin'), controller.handler);

// New way (recommended)
app.get('/products', authenticate, authorize(['admin']), controller.handler);
```

## Troubleshooting

### Common Issues

1. **401 Unauthorized**: Check JWT token validity and expiration
2. **403 Forbidden**: Verify user has required role
3. **Token Expired**: Refresh token or re-authenticate
4. **Invalid Token Format**: Ensure "Bearer " prefix is included

### Debug Mode

Enable debug logging by setting environment variable:

```bash
DEBUG=auth:*
```

## Future Enhancements

1. **Refresh Token Support**: Implement token refresh mechanism
2. **Multi-Factor Authentication**: Add 2FA support
3. **Audit Logging**: Track authentication and authorization events
4. **Rate Limiting**: Implement per-user rate limiting
5. **Session Management**: Add session tracking and management

## Support

For questions or issues related to authentication and authorization:

- Check the test files for usage examples
- Review the middleware implementation
- Consult the API documentation in Swagger UI (`/docs`)
- Check the constants file for error messages
