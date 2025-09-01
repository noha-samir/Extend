import { Router } from 'express';
import orderRoutes from '../modules/orders/orders.routes';
import userRoutes from '../modules/users/users.routes';

const router = Router();

// API routes
router.use('/', orderRoutes);
router.use('/', userRoutes);

export default router;
