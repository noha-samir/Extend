import { Sequelize } from 'sequelize-typescript';
import { SequelizeOptions } from 'sequelize-typescript';
import config from '../config/database';

// Import all models
import User from './models/User';
import Product from './models/Product';
import Category from './models/Category';
import Order from './models/Order';
import OrderItem from './models/OrderItem';

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env as keyof typeof config];

export const sequelize = new Sequelize({
  database: dbConfig.database,
  username: dbConfig.username,
  password: dbConfig.password,
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: dbConfig.dialect,
  logging: dbConfig.logging,
  pool: dbConfig.pool,
} as SequelizeOptions);

// Add models to the sequelize instance
sequelize.addModels([User, Product, Category, Order, OrderItem]);

export default sequelize;
