# E-commerce API

A modern e-commerce API built with Node.js, TypeScript, Express, and Sequelize ORM.

## Features

- **TypeScript**: Full TypeScript support with strict type checking
- **ESM Modules**: Modern ES modules throughout the codebase
- **Sequelize ORM**: Database abstraction with PostgreSQL/MySQL support
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Admin and client role separation
- **Soft Delete**: Data preservation with soft delete functionality
- **Pagination**: Smart pagination with sorting and filtering
- **API Documentation**: Swagger/OpenAPI documentation
- **Validation**: Request validation with Joi
- **Testing**: Jest and Supertest for comprehensive testing
- **Security**: Helmet, CORS, and other security middleware

## Prerequisites

- Node.js >= 18
- PostgreSQL or MySQL database
- Docker (optional, for local database)

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd ecommerce-api
cp .env.example .env
npm ci
```

### 2. Database Setup

```bash
# Start database (if using docker-compose)
docker compose up -d db

# Build TypeScript (needed for migrations)
npm run build

# Run migrations
npm run db:migrate

# Run seeders
npm run db:seed
```

### 3. Run Application

```bash
# Development mode
npm run dev

# Production mode
npm run start
```

## API Documentation

- **Swagger UI**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## Project Structure

```
src/
├── app.ts                 # Express app configuration
├── server.ts              # Server startup
├── config/                # Configuration files
├── database/              # Database layer
│   ├── index.ts           # Sequelize initialization
│   ├── models/            # Sequelize models
│   ├── migrations/        # Database migrations
│   └── seeders/           # Database seeders
├── middleware/            # Express middleware
│   ├── auth.ts            # JWT authentication
│   ├── rbac.ts            # Role-based access control
│   └── pagination.ts      # Pagination middleware
├── modules/               # Feature modules
│   ├── orders/            # Order management
│   │   ├── orders.controller.ts
│   │   ├── orders.service.ts
│   │   ├── orders.routes.ts
│   │   ├── orders.validator.ts
│   │   └── orders.formatter.ts
│   └── users/             # User management
│       ├── users.controller.ts
│       ├── users.service.ts
│       ├── users.routes.ts
│       ├── users.validator.ts
│       └── users.formatter.ts
├── utils/                 # Utility functions
├── docs/                  # API documentation
└── tests/                 # Test files
    ├── unit/              # Unit tests
    └── integration/       # Integration tests
```

## API Endpoints

### Orders (Client)

- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders` - List orders (with pagination/filtering)
- `GET /api/v1/orders/:id` - Get order details
- `PATCH /api/v1/orders/:id` - Update order

### Orders (Admin)

- `POST /api/v1/admin/orders` - Create order on behalf of user
- `GET /api/v1/admin/orders` - List all orders
- `GET /api/v1/admin/orders/:id` - Get order details
- `PATCH /api/v1/admin/orders/:id` - Update order
- `DELETE /api/v1/admin/orders/:id` - Soft delete order
- `POST /api/v1/admin/orders/:id/restore` - Restore deleted order

### Users (Admin Only)

- `POST /api/v1/admin/users` - Create user
- `GET /api/v1/admin/users` - List users
- `GET /api/v1/admin/users/:id` - Get user details
- `PATCH /api/v1/admin/users/:id` - Update user
- `DELETE /api/v1/admin/users/:id` - Soft delete user
- `POST /api/v1/admin/users/:id/restore` - Restore deleted user

## Query Parameters

### Pagination

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `sort` - Sort fields (e.g., "createdAt:desc,name:asc")

### Filtering

- `q` - Text search
- `status` - Filter by status (orders)
- `role` - Filter by role (users)
- `isActive` - Filter by active status

### Examples

```
GET /api/v1/orders?page=2&limit=20&status=paid&sort=createdAt:desc,total:asc
GET /api/v1/admin/users?role=client&q=john&page=1&limit=10
```

## Environment Variables

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=ecommerce_db
DB_DIALECT=mysql

# JWT
JWT_SECRET=your-secret-key

# Swagger
SWAGGER_SERVER=http://localhost:3000
```

## Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build TypeScript
npm run start            # Start production server

# Database
npm run db:migrate       # Run migrations
npm run db:migrate:undo  # Undo last migration
npm run db:seed          # Run seeders
npm run db:reset         # Reset database

# Testing
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:ci          # Run tests with coverage

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
```

## Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:ci
```

## Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **JWT**: Token-based authentication
- **RBAC**: Role-based access control
- **Input Validation**: Joi schema validation
- **Rate Limiting**: Request rate limiting
- **SQL Injection Protection**: Sequelize ORM

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run the test suite
6. Submit a pull request

## License

MIT License - see LICENSE file for details.
