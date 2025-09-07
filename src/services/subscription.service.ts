import { randomUUID } from 'crypto';
import { DEFAULT_EXCHANGE_RATES_USD, CURRENCY_MINOR_UNIT_FACTOR } from '../shared/constants';
import { BillingInterval, CurrencyCode } from '../shared/constants';
import { subscriptionsById, subscriptionIdByDonorId, Subscription } from '../models/subscription';
import { transactions, Transaction } from '../models/transaction';
import { LlmService, MockLlmService } from './llm.service';
import { auditLogger } from '../shared/auditLogger';

export interface CreateSubscriptionInput {
  donorId: string;
  amount: number; // major units
  currency: CurrencyCode;
  interval: BillingInterval;
  campaignDescription: string;
  startImmediately?: boolean;
}

export class SubscriptionService {
  private readonly llm: LlmService;

  constructor(llm: LlmService = new MockLlmService()) {
    this.llm = llm;
  }

  async create(input: CreateSubscriptionInput): Promise<Subscription> {
    const { donorId, amount, currency, interval, campaignDescription } = input;

    if (subscriptionIdByDonorId.has(donorId)) {
      const existingId = subscriptionIdByDonorId.get(donorId)!;
      const existing = subscriptionsById.get(existingId)!;
      if (existing.isActive) throw new Error('Active subscription already exists for donor');
    }

    const analysis = await this.llm.analyzeCampaign(campaignDescription);

    const id = randomUUID();
    const now = new Date();
    const nextChargeAt = input.startImmediately ? now : this.calculateNextCharge(now, interval);
    const subscription: Subscription = {
      id,
      donorId,
      amountMinor: toMinorUnits(amount, currency),
      currency,
      amountUsdMinor: toUsdMinor(amount, currency),
      interval,
      campaignDescription,
      tags: analysis.tags,
      summary: analysis.summary,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      nextChargeAt,
    };

    subscriptionsById.set(id, subscription);
    subscriptionIdByDonorId.set(donorId, id);
    auditLogger.info({ event: 'subscription.created', subscriptionId: id, donorId, currency, interval }, 'Subscription created');
    return subscription;
  }

  cancelByDonorId(donorId: string): Subscription | null {
    const id = subscriptionIdByDonorId.get(donorId);
    if (!id) return null;
    const sub = subscriptionsById.get(id);
    if (!sub) return null;
    if (!sub.isActive) return sub;
    sub.isActive = false;
    sub.updatedAt = new Date();
    subscriptionsById.set(id, sub);
    auditLogger.info({ event: 'subscription.cancelled', subscriptionId: id, donorId }, 'Subscription cancelled');
    return sub;
  }

  listActive(): Subscription[] {
    return Array.from(subscriptionsById.values()).filter((s) => s.isActive);
  }

  listAll(): Subscription[] {
    return Array.from(subscriptionsById.values());
  }

  processDueCharges(now: Date = new Date()): Transaction[] {
    const processed: Transaction[] = [];
    for (const sub of subscriptionsById.values()) {
      if (!sub.isActive) continue;
      if (sub.nextChargeAt <= now) {
        const txn: Transaction = {
          id: randomUUID(),
          subscriptionId: sub.id,
          donorId: sub.donorId,
          amountMinor: sub.amountMinor,
          currency: sub.currency,
          chargedAt: now,
          normalizedUsdAmount: Number((sub.amountUsdMinor / CURRENCY_MINOR_UNIT_FACTOR.USD).toFixed(2)),
        };
        transactions.push(txn);
        sub.lastChargedAt = now;
        sub.nextChargeAt = this.calculateNextCharge(now, sub.interval);
        sub.updatedAt = now;
        auditLogger.info({
          event: 'subscription.charged',
          subscriptionId: sub.id,
          donorId: sub.donorId,
          amountMinor: sub.amountMinor,
          currency: sub.currency,
          normalizedUsdAmount: txn.normalizedUsdAmount,
        }, 'Recurring charge processed');
        processed.push(txn);
      }
    }
    return processed;
  }

  private calculateNextCharge(from: Date, interval: BillingInterval): Date {
    const next = new Date(from.getTime());
    switch (interval) {
      case 'daily':
        next.setDate(next.getDate() + 1);
        break;
      case 'weekly':
        next.setDate(next.getDate() + 7);
        break;
      case 'monthly':
        next.setMonth(next.getMonth() + 1);
        break;
    }
    return next;
  }
}

function toMinorUnits(amountMajor: number, currency: CurrencyCode): number {
  const factor = CURRENCY_MINOR_UNIT_FACTOR[currency];
  return Math.round(amountMajor * factor);
}

function toUsdMinor(amountMajor: number, currency: CurrencyCode): number {
  const rate = DEFAULT_EXCHANGE_RATES_USD[currency];
  const usdMajor = amountMajor * rate;
  const usdMinorFactor = CURRENCY_MINOR_UNIT_FACTOR.USD;
  return Math.round(usdMajor * usdMinorFactor);
}