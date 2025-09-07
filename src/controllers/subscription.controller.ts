import { Request, Response } from 'express';
import { z } from 'zod';
import { BILLING_INTERVALS, SUPPORTED_CURRENCIES, CURRENCY_MINOR_UNIT_FACTOR } from '../shared/constants';
import { SubscriptionService } from '../services/subscription.service';
import { transactions } from '../models/transaction';
import { paginate, parsePageParams } from '../shared/pagination';
import { Subscription } from '../models/subscription';
import { CurrencyCode } from '../shared/constants';

const createSchema = z.object({
  donorId: z.string().min(1),
  amount: z.number().positive(),
  currency: z.enum(SUPPORTED_CURRENCIES),
  interval: z.enum(BILLING_INTERVALS),
  campaignDescription: z.string().min(5),
  startImmediately: z.boolean().optional(),
});

export class SubscriptionController {
  private readonly service = new SubscriptionService();

  create = async (req: Request, res: Response) => {
    const result = createSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ error: 'Invalid request', details: result.error.flatten() });
    try {
      const sub = await this.service.create(result.data);
      return res.status(201).json(presentSubscription(sub));
    } catch (err: any) {
      if (err?.message?.includes('Active subscription')) return res.status(409).json({ error: err.message });
      return res.status(500).json({ error: 'Failed to create subscription' });
    }
  };

  cancel = (req: Request, res: Response) => {
    const { donorId } = req.params as { donorId: string };
    const sub = this.service.cancelByDonorId(donorId);
    if (!sub) return res.status(404).json({ error: 'Subscription not found' });
    return res.json(presentSubscription(sub));
  };

  list = (req: Request, res: Response) => {
    const { page, pageSize } = parsePageParams(req.query as Record<string, unknown>);
    const all = this.service.listActive();
    const { data, meta } = paginate(all, { page, pageSize });
    const presented = data.map(presentSubscription);
    return res.json({ data: presented, meta });
  };

  listTransactions = (req: Request, res: Response) => {
    const { page, pageSize } = parsePageParams(req.query as Record<string, unknown>);
    const { data, meta } = paginate(transactions, { page, pageSize });
    return res.json({ data, meta });
  };
}

export const subscriptionController = new SubscriptionController();

function presentSubscription(s: Subscription) {
  const factor = CURRENCY_MINOR_UNIT_FACTOR[s.currency as CurrencyCode];
  const amount = Number((s.amountMinor / factor).toFixed(2));
  const amountUsd = Number((s.amountUsdMinor / CURRENCY_MINOR_UNIT_FACTOR.USD).toFixed(2));
  return {
    id: s.id,
    donorId: s.donorId,
    amount,
    currency: s.currency,
    amountUsd,
    interval: s.interval,
    campaignDescription: s.campaignDescription,
    tags: s.tags,
    summary: s.summary,
    isActive: s.isActive,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    lastChargedAt: s.lastChargedAt,
    nextChargeAt: s.nextChargeAt,
  };
}


