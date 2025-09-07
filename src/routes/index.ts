import { Router } from 'express';
import healthRoutes from './health.routes';
import subscriptionRoutes from './subscription.routes';
import transactionsRoutes from './transactions.routes';
const router = Router();
router.use('/health', healthRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/transactions', transactionsRoutes);
export default router;
