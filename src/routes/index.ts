import { Router } from 'express';
import orderRoutes from '../modules/orders/orders.routes';
import userRoutes from '../modules/users/users.routes';
import categoryRoutes from '../modules/categories/categories.routes';
import authRoutes from '../modules/auth/auth.routes';

const router = Router();

// API routes
router.use('/', orderRoutes);
router.use('/', userRoutes);
router.use('/', categoryRoutes);
router.use('/', authRoutes);

export default router;
