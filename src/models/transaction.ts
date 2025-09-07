import { CurrencyCode } from '../shared/constants';

export type TransactionId = string;

export interface Transaction {
  id: TransactionId;
  subscriptionId: string;
  donorId: string;
  amountMinor: number;
  currency: CurrencyCode;
  chargedAt: Date;
  normalizedUsdAmount: number; // derived using exchange rates
}

export const transactions: Transaction[] = [];


