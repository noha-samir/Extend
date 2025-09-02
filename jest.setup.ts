// Jest setup file
import dotenv from 'dotenv';

// Load environment variables for tests
dotenv.config({ path: '.env.test' });

// Set default test environment variables if not present
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
// Enable integration tests by default in CI unless explicitly disabled
process.env.RUN_INTEGRATION = process.env.RUN_INTEGRATION || 'true';

// Configure test database to use SQLite in-memory
process.env.DB_DIALECT = 'sqlite';
process.env.DB_NAME_TEST = ':memory:';
process.env.DB_USER = '';
process.env.DB_PASSWORD = '';
process.env.DB_HOST = '';
process.env.DB_PORT = '';

// Global test timeout
jest.setTimeout(10000);

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
