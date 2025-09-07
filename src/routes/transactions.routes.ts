import { Router } from 'express';
import { transactions } from '../models/transaction';
import { parsePageParams, paginate } from '../shared/pagination';
import { SubscriptionService } from '../services/subscription.service';

const router = Router();

// GET /transactions
router.get('/', (req, res) => {
  const { page, pageSize } = parsePageParams(req.query as Record<string, unknown>);
  const { data, meta } = paginate(transactions, { page, pageSize });
  return res.json({ data, meta });
});

export default router;

// Development helper: trigger processing of due charges now
if (process.env.NODE_ENV !== 'production') {
  const service = new SubscriptionService();
  router.post('/process-now', (_req, res) => {
    const processed = service.processDueCharges(new Date());
    return res.json({ processed: processed.length });
  });
}


