# E-commerce API - Quick Start Guide

## 🚀 Quick Start with Docker

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd ecommerce-api
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Access the Application**
   - API: http://localhost:3000/api/v1
   - Documentation: http://localhost:3000/docs
   - Database Admin: http://localhost:8080 (phpMyAdmin)

## 🔧 Manual Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment**
   ```bash
   cp env.example .env
   # Edit .env with your database settings
   ```

3. **Setup Database**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📚 API Documentation

Visit http://localhost:3000/docs for interactive API documentation.

## 🔑 Demo Credentials

- **Admin**: admin@example.com / admin123
- **Customer**: customer@example.com / admin123

## 📁 Project Structure

```
├── src/
│   ├── config/          # App configuration
│   ├── controllers/     # Request handlers
│   ├── formatters/      # Response formatting
│   ├── middlewares/     # Express middlewares
│   ├── models/          # Sequelize models
│   ├── repositories/    # Database operations
│   ├── routes/          # API routes
│   ├── validations/     # Joi schemas
│   └── tests/           # Unit tests
├── migrations/          # Database migrations
├── seeders/            # Demo data
├── postman/            # Postman collection
└── docs/               # Documentation
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Check code quality
- `npm run format` - Format code
- `npm run db:migrate` - Run migrations
- `npm run db:seed` - Seed database
- `npm run db:reset` - Reset database

## 🔒 Security Features

- JWT Authentication
- Role-based Authorization
- Rate Limiting
- Input Validation
- CORS Protection
- Helmet Security Headers

## 📊 Monitoring

- Health Check: `/api/v1/health`
- Structured Logging with Winston
- Request/Response Logging
- Error Tracking

## 🐳 Docker Services

- **app**: Node.js API (port 3000)
- **db**: MySQL Database (port 3306)
- **phpmyadmin**: Database Admin (port 8080)

## 📝 Environment Variables

Key variables to configure:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET` (change in production!)
- `NODE_ENV` (development/production)

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Configure production database
3. Set secure `JWT_SECRET`
4. Use `npm run build && npm start`
5. Or deploy with Docker

## 📞 Support

For issues and questions:
1. Check the documentation at `/docs`
2. Review the README.md
3. Check the test files for usage examples
4. Open an issue on GitHub
