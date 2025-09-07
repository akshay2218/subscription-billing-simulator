import { BillingInterval, CurrencyCode } from '../shared/constants';

export type SubscriptionId = string;

export interface Subscription {
  id: SubscriptionId;
  donorId: string;
  amountMinor: number; // amount in minor units (e.g., cents, paise)
  currency: CurrencyCode;
  amountUsdMinor: number; // normalized amount in USD minor units
  interval: BillingInterval;
  campaignDescription: string;
  tags: string[];
  summary: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastChargedAt?: Date;
  nextChargeAt: Date;
}

// In-memory store
export const subscriptionsById = new Map<SubscriptionId, Subscription>();
export const subscriptionIdByDonorId = new Map<string, SubscriptionId>();


