# E-commerce API

A comprehensive, production-ready e-commerce API built with Node.js, TypeScript, and Sequelize ORM. This API provides full CRUD operations for users, products, orders, and order items with proper business logic and data integrity.

## 🚀 Features

### Core Modules

- **Users Management** - Complete user lifecycle with role-based access control
- **Products Catalog** - Product management with inventory tracking
- **Orders Processing** - Order lifecycle management with status tracking
- **Order Items** - Detailed order item management with stock validation

### Business Logic

- **Inventory Management** - Automatic stock updates when orders are placed/modified
- **Order Processing** - Complete order workflow from draft to delivery
- **Price Calculations** - Automatic total calculations based on product prices and quantities
- **Data Integrity** - Foreign key constraints and business rule validation

### Technical Features

- **TypeScript** - Full type safety and modern JavaScript features
- **Sequelize ORM** - Robust database operations with migrations and seeders
- **JWT Authentication** - Secure API access with role-based permissions
- **Comprehensive Testing** - Unit and integration tests for all modules
- **API Documentation** - Swagger/OpenAPI documentation
- **Postman Collection** - Ready-to-use API testing collection

## 🏗️ Architecture

```
src/
├── config/           # Configuration files
├── database/         # Database models, migrations, seeders
├── middleware/       # Authentication, pagination, RBAC
├── modules/          # Business logic modules
│   ├── users/        # User management
│   ├── products/     # Product catalog
│   ├── orders/       # Order processing
│   └── orders/       # Order items management
├── routes/           # API route definitions
├── utils/            # Utility functions
└── tests/            # Test suites
```

## 📊 Database Schema

### Users Table

- User authentication and profile information
- Role-based access control (admin/client)
- Soft delete support

### Products Table

- Product catalog with pricing and inventory
- Category classification
- Stock level tracking

### Orders Table

- Order lifecycle management
- Status tracking (draft → confirmed → processing → shipped → delivered)
- Shipping and billing information

### Order Items Table

- Individual items within orders
- Quantity and pricing information
- Product reference with stock validation

## 🔧 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd ecommerce-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment setup**

   ```bash
   cp env.example .env
   # Edit .env with your database credentials
   ```

4. **Database setup**

   ```bash
   # Run migrations
   npm run migrate

   # Seed demo data
   npm run seed
   ```

5. **Start the application**

   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## 📚 API Endpoints

### Authentication

- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Users

- `POST /users` - Create new user
- `GET /users/:id` - Get user by ID
- `GET /users/email/:email` - Get user by email
- `GET /users` - Get all users with pagination
- `PUT /users/:id` - Update user
- `PATCH /users/:id/role` - Change user role
- `PATCH /users/:id/activate` - Activate user
- `PATCH /users/:id/deactivate` - Deactivate user
- `DELETE /users/:id` - Soft delete user
- `PATCH /users/:id/restore` - Restore deleted user

### Products

- `POST /products` - Create new product
- `GET /products/:id` - Get product by ID
- `GET /products/name/:name` - Get product by name
- `GET /products` - Get all products with pagination
- `GET /products/category/:category` - Get products by category
- `GET /products/search/:keyword` - Search products
- `PUT /products/:id` - Update product
- `PATCH /products/:id/stock` - Update product stock
- `PATCH /products/:id/price` - Update product price
- `PATCH /products/:id/activate` - Activate product
- `PATCH /products/:id/deactivate` - Deactivate product
- `GET /products/low-stock` - Get low stock products
- `DELETE /products/:id` - Soft delete product
- `PATCH /products/:id/restore` - Restore deleted product

### Orders

- `POST /orders` - Create new order
- `GET /orders/:id` - Get order by ID
- `GET /orders/number/:orderNumber` - Get order by number
- `GET /orders` - Get all orders with pagination
- `GET /orders/user/:userId` - Get orders by user
- `GET /orders/status/:status` - Get orders by status
- `PUT /orders/:id` - Update order
- `PATCH /orders/:id/status` - Update order status
- `POST /orders/:id/items` - Add item to order
- `PATCH /orders/:id/items/:itemId/quantity` - Update item quantity
- `DELETE /orders/:id/items/:itemId` - Remove item from order
- `PATCH /orders/:id/confirm` - Confirm order
- `PATCH /orders/:id/cancel` - Cancel order
- `DELETE /orders/:id` - Soft delete order
- `PATCH /orders/:id/restore` - Restore deleted order

### Order Items

- `POST /order-items/order/:orderId` - Create new order item
- `GET /order-items/:id` - Get order item by ID
- `GET /order-items` - Get all order items with pagination
- `GET /order-items/order/:orderId` - Get items by order
- `GET /order-items/product/:productId` - Get items by product
- `PUT /order-items/:id` - Update order item
- `PATCH /order-items/:id/quantity` - Update item quantity
- `DELETE /order-items/:id` - Remove order item
- `GET /order-items/order/:orderId/summary` - Get order summary
- `DELETE /order-items/:id/soft` - Soft delete order item
- `PATCH /order-items/:id/restore` - Restore deleted order item

## 🧪 Testing

### Run Tests

```bash
# All tests
npm test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Test coverage
npm run test:coverage
```

### Test Structure

- **Unit Tests** - Individual service and utility function testing
- **Integration Tests** - API endpoint and database interaction testing
- **Test Coverage** - Comprehensive coverage reporting

## 📖 API Documentation

### Swagger UI

Access the interactive API documentation at `/docs` when the server is running.

### Postman Collection

Import the provided Postman collection (`postman/ecommerce_collection.json`) for easy API testing.

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Admin and client role permissions
- **Input Validation** - Comprehensive request validation
- **SQL Injection Protection** - Parameterized queries
- **XSS Protection** - Input sanitization
- **Rate Limiting** - API abuse prevention

## 🚀 Deployment

### Docker

```bash
# Build image
docker build -t ecommerce-api .

# Run container
docker run -p 3000:3000 ecommerce-api
```

### Environment Variables

- `DATABASE_URL` - Database connection string
- `JWT_SECRET` - JWT signing secret
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)

## 📝 Business Logic

### Order Processing Flow

1. **Draft** - Order created, items can be added/removed
2. **Confirmed** - Order confirmed, stock reserved
3. **Processing** - Order being prepared
4. **Shipped** - Order shipped to customer
5. **Delivered** - Order completed
6. **Cancelled** - Order cancelled, stock restored

### Inventory Management

- Stock automatically reduced when items added to orders
- Stock restored when items removed or orders cancelled
- Low stock alerts available
- Stock validation prevents overselling

### Price Calculations

- Unit prices stored at time of order
- Total prices calculated automatically
- Order totals updated when items modified

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the API documentation
- Review the test examples
- Consult the business logic documentation

## 🔄 Changelog

### Version 1.0.0

- Complete user management system
- Full product catalog with inventory
- Comprehensive order processing
- Order item management
- Comprehensive testing suite
- API documentation
- Postman collection
- Docker support
