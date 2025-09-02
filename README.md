# 🚀 E-commerce API - Enterprise-Grade Solution

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-blue?style=for-the-badge&logo=typescript)
![Sequelize](https://img.shields.io/badge/Sequelize-6.35+-orange?style=for-the-badge&logo=sequelize)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue?style=for-the-badge&logo=mysql)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=for-the-badge&logo=docker)
![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**A comprehensive, production-ready e-commerce API built with Node.js, TypeScript, and Sequelize ORM. This API provides full CRUD operations for users, products, orders, and order items with proper business logic and data integrity.**

</div>

---

## 🎯 **What Makes This API Special?**

<div align="center">

| 🏆 **Enterprise Features** | 🚀 **Performance** | 🔒 **Security**    | 📊 **Scalability**   |
| -------------------------- | ------------------ | ------------------ | -------------------- |
| Full TypeScript Support    | Optimized Queries  | JWT Authentication | Horizontal Scaling   |
| Comprehensive Testing      | Connection Pooling | RBAC Authorization | Load Balancing Ready |
| Auto Documentation         | Caching Ready      | Rate Limiting      | Microservices Ready  |
| Business Logic             | Async Operations   | Input Validation   | Database Sharding    |

</div>

---

## 🌟 **Core Features**

### 🎭 **Core Modules**

- **👥 Users Management** - Complete user lifecycle with role-based access control
- **📦 Products Catalog** - Product management with inventory tracking
- **🛒 Orders Processing** - Order lifecycle management with status tracking
- **📋 Order Items** - Detailed order item management with stock validation

### 💼 **Business Logic**

- **📊 Inventory Management** - Automatic stock updates when orders are placed/modified
- **🔄 Order Processing** - Complete order workflow from draft to delivery
- **💰 Price Calculations** - Automatic total calculations based on product prices and quantities
- **🔒 Data Integrity** - Foreign key constraints and business rule validation

### ⚡ **Technical Features**

- **🔷 TypeScript** - Full type safety and modern JavaScript features
- **🗄️ Sequelize ORM** - Robust database operations with migrations and seeders
- **🔐 JWT Authentication** - Secure API access with role-based permissions
- **🧪 Comprehensive Testing** - Unit and integration tests for all modules
- **📚 API Documentation** - Swagger/OpenAPI documentation
- **📮 Postman Collection** - Ready-to-use API testing collection

---

## 🏗️ **Architecture Overview**

```mermaid
graph TB
    A[Client Request] --> B[Rate Limiter]
    B --> C[Authentication]
    C --> D[Authorization]
    D --> E[Validation]
    E --> F[Business Logic]
    F --> G[Database Layer]
    G --> H[Response Formatter]
    H --> I[Client Response]

    J[Swagger Docs] --> K[API Documentation]
    L[Postman Collection] --> M[Testing Suite]
    N[Unit Tests] --> O[Integration Tests]
    P[Health Check] --> Q[Monitoring]
```

### 📁 **Project Structure**

```
src/
├── 📁 config/           # Configuration files
├── 🗄️ database/         # Database models, migrations, seeders
├── 🛡️ middleware/       # Authentication, pagination, RBAC
├── 🏢 modules/          # Business logic modules
│   ├── 👥 users/        # User management
│   ├── 📦 products/     # Product catalog
│   ├── 🛒 orders/       # Order processing
│   └── 📋 orders/       # Order items management
├── 🛣️ routes/           # API route definitions
├── 🛠️ utils/            # Utility functions
└── 🧪 tests/            # Test suites
```

---

## 🗄️ **Database Schema**

### 👥 **Users Table**

- User authentication and profile information
- Role-based access control (admin/client)
- Soft delete support

### 📦 **Products Table**

- Product catalog with pricing and inventory
- Category classification
- Stock level tracking

### 🛒 **Orders Table**

- Order lifecycle management
- Status tracking (draft → confirmed → processing → shipped → delivered)
- Shipping and billing information

### 📋 **Order Items Table**

- Individual items within orders
- Quantity and pricing information
- Product reference with stock validation

---

## 🚀 **Quick Start Guide**

### 🔧 **Option 1: Manual Setup (Recommended for Development)**

```bash
# 1. Clone the repository
git clone <repository-url>
cd ecommerce-api

# 2. Install dependencies
npm install

# 3. Environment setup
cp env.example .env
# ⚠️ Edit .env with your database credentials

# 4. Database setup
npm run db:migrate    # Create database tables
npm run db:seed       # Add demo data

# 5. Start the application
npm run dev           # Development mode
# OR
npm start             # Production mode
```

### 📋 **Detailed Local Installation Steps**

#### **Prerequisites**

- Node.js 18+ installed
- MySQL 8.0+ running locally
- Git installed

#### **Step-by-Step Installation**

1. **Clone Repository**

   ```bash
   git clone <repository-url>
   cd ecommerce-api
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Configure Environment**

   ```bash
   # Copy environment template
   cp env.example .env

   # Edit .env file with your database settings
   # Key variables to configure:
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=ecommerce_db
   DB_USER=root
   DB_PASSWORD=your_password
   JWT_SECRET=your-super-secret-key
   ```

4. **Setup Database**

   ```bash
   # Create database tables
   npm run db:migrate

   # Add sample data
   npm run db:seed
   ```

5. **Run the Application**

   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start

   # Build and run
   npm run build && npm start
   ```

#### **Verify Installation**

- 🌐 API running at: http://localhost:3000/api/v1
- 📚 Documentation at: http://localhost:3000/docs
- 🧪 Health check at: http://localhost:3000/api/v1/health

---

## 🏗️ **Building the Application**

### **Development vs Production**

```bash
# Development Mode (with auto-reload)
npm run dev

# Production Mode (requires build first)
npm run build        # Compile TypeScript to JavaScript
npm start           # Run the compiled application
```

### **Build Process**

```bash
# Clean previous builds
npm run clean

# Build for production
npm run build

# Verify build output
ls dist/            # Check compiled files
```

### **Build Scripts Available**

| Script          | Description                             |
| --------------- | --------------------------------------- |
| `npm run clean` | Remove dist/ folder and build artifacts |
| `npm run build` | Compile TypeScript to JavaScript        |
| `npm start`     | Run production build                    |
| `npm run dev`   | Development mode with hot reload        |

**Note:** The `dist/` folder contains the compiled JavaScript files ready for production deployment.

---

### 🐳 **Option 2: Docker (Quick Setup)**

```bash
# 1. Clone the repository
git clone <repository-url>
cd ecommerce-api

# 2. Start everything with Docker Compose
docker-compose up -d

# 3. Access your application
# 🌐 API: http://localhost:3000/api/v1
# 📚 Docs: http://localhost:3000/docs
# 🗄️ Database Admin: http://localhost:8080 (phpMyAdmin)
```

**Docker Benefits:**

- 🚀 No need to install MySQL locally
- 🔧 Pre-configured environment
- 📦 Consistent setup across machines
- 🗄️ Includes phpMyAdmin for database management

---

## ⚙️ **Configuration & Environment**

### 🔑 **Required Environment Variables**

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ecommerce_db
DB_USER=root
DB_PASSWORD=your_password
DB_DIALECT=mysql

# JWT Configuration (CRITICAL - Change in production!)
JWT_SECRET=your-super-secret-jwt-key-must-be-at-least-32-characters-long

# Server Configuration
NODE_ENV=development
PORT=3000
```

### 🎯 **Quick Configuration**

1. **Copy environment file**: `cp env.example .env`
2. **Edit database settings** in `.env`
3. **Set JWT secret** (use a strong, unique key)
4. **Configure CORS origins** if needed

---

## 🧪 **Testing & Quality**

### 🚀 **Run Tests**

```bash
# All tests
npm test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Test coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### 📊 **Test Structure**

- **🧪 Unit Tests** - Individual service and utility function testing
- **🔗 Integration Tests** - API endpoint and database interaction testing
- **📈 Test Coverage** - Comprehensive coverage reporting

---

## 📚 **API Documentation**

### 🌐 **Swagger UI**

Access the interactive API documentation at `/docs` when the server is running.

### 📮 **Postman Collection**

Import the provided Postman collection (`postman/ecommerce_collection.json`) for easy API testing.

---

## 🔒 **Security Features**

<div align="center">

| 🛡️ **Authentication** | 🔐 **Authorization** | 🚫 **Protection** | 📊 **Monitoring** |
| --------------------- | -------------------- | ----------------- | ----------------- |
| JWT Tokens            | Role-Based Access    | SQL Injection     | Request Logging   |
| Secure Sessions       | Permission Control   | XSS Protection    | Security Events   |
| Token Expiration      | Admin Controls       | Rate Limiting     | Error Tracking    |
| Refresh Tokens        | Client Isolation     | CORS Protection   | Health Checks     |

</div>

---

## 🚀 **Deployment Options**

### 🐳 **Docker Deployment**

```bash
# Build image
docker build -t ecommerce-api .

# Run container
docker run -p 3000:3000 ecommerce-api

# Or use Docker Compose
docker-compose up -d
```

### ☁️ **Cloud Deployment**

- **AWS**: Deploy to EC2, ECS, or Lambda
- **Google Cloud**: App Engine or Cloud Run
- **Azure**: App Service or Container Instances
- **Heroku**: One-click deployment

### 🔧 **Environment Variables**

- `DATABASE_URL` - Database connection string
- `JWT_SECRET` - JWT signing secret
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)

---

## 📝 **Business Logic**

### 🛒 **Order Processing Flow**

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Confirmed
    Confirmed --> Processing
    Processing --> Shipped
    Shipped --> Delivered
    Draft --> Cancelled
    Confirmed --> Cancelled
    Processing --> Cancelled
    Cancelled --> [*]
    Delivered --> [*]
```

1. **📝 Draft** - Order created, items can be added/removed
2. **✅ Confirmed** - Order confirmed, stock reserved
3. **⚙️ Processing** - Order being prepared
4. **🚚 Shipped** - Order shipped to customer
5. **📦 Delivered** - Order completed
6. **❌ Cancelled** - Order cancelled, stock restored

### 📊 **Inventory Management**

- Stock automatically reduced when items added to orders
- Stock restored when items removed or orders cancelled
- Low stock alerts available
- Stock validation prevents overselling

### 💰 **Price Calculations**

- Unit prices stored at time of order
- Total prices calculated automatically
- Order totals updated when items modified

---

## 🤝 **Contributing**

<div align="center">

We welcome contributions! Here's how to get started:

</div>

1. 🍴 Fork the repository
2. 🌿 Create a feature branch
3. ✏️ Make your changes
4. 🧪 Add tests for new functionality
5. ✅ Ensure all tests pass
6. 📤 Submit a pull request

---

## 📄 **License**

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🆘 **Support & Resources**

<div align="center">

### 📚 **Documentation**

- **API Docs**: `/docs` endpoint
- **Postman Collection**: `postman/` directory
- **Test Examples**: `tests/` directory

### 🆘 **Getting Help**

- 📖 Check the API documentation
- 🧪 Review the test examples
- 🐛 Create an issue in the repository
- 💬 Join our community discussions

</div>

---

## 🔄 **Changelog**

### 🎉 **Version 1.0.0**

- ✅ Complete user management system
- ✅ Full product catalog with inventory
- ✅ Comprehensive order processing
- ✅ Order item management
- ✅ Comprehensive testing suite
- ✅ API documentation
- ✅ Postman collection
- ✅ Docker support
