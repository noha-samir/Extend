import { User, Product, Order } from '../../database/models';
import bcrypt from 'bcryptjs';

interface CreateTestUserOptions {
  role?: 'admin' | 'client';
  email?: string;
  password?: string;
}

export const createTestUser = async (options: CreateTestUserOptions = {}) => {
  const {
    role = 'client',
    email = `test-${Date.now()}@example.com`,
    password = 'TestPass123!',
  } = options;

  const hashedPassword = await bcrypt.hash(password, 10);

  return await User.create({
    email,
    password: hashedPassword,
    firstName: 'Test',
    lastName: 'User',
    role,
    isActive: true,
  });
};

export const createTestProduct = async () => {
  return await Product.create({
    name: `Test Product ${Date.now()}`,
    description: 'A test product for testing purposes',
    price: 99.99,
    stock: 100,
    isActive: true,
  });
};

export const createTestOrder = async (userId: string) => {
  return await Order.create({
    userId,
    orderNumber: `TEST-${Date.now()}`,
    status: 'draft',
    totalAmount: 99.99,
    currency: 'USD',
  });
};

export const cleanupTestData = async () => {
  // Clean up test data in reverse order of dependencies
  await Order.destroy({ where: {} });
  await Product.destroy({ where: {} });
  await User.destroy({ where: {} });
};

export const createNextMock = () => jest.fn();
