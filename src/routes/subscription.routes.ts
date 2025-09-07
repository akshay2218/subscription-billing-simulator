import { Router } from 'express';
import { subscriptionController } from '../controllers/subscription.controller';

const router = Router();

// POST /subscriptions
router.post('/', subscriptionController.create);

// DELETE /subscriptions/:donorId
router.delete('/:donorId', subscriptionController.cancel);

// GET /subscriptions (stretch)
router.get('/', subscriptionController.list);

// Transactions are exposed at /transactions via separate route

export default router;


