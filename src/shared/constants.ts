export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX = 100;

// Billing
export const BILLING_INTERVALS = ['daily', 'weekly', 'monthly'] as const;
export type BillingInterval = typeof BILLING_INTERVALS[number];

// Currency
export const SUPPORTED_CURRENCIES = ['USD', 'INR', 'EUR', 'GBP'] as const;
export type CurrencyCode = typeof SUPPORTED_CURRENCIES[number];

// Exchange rates to USD for normalization (illustrative only)
export const DEFAULT_EXCHANGE_RATES_USD: Record<CurrencyCode, number> = {
  USD: 1,
  INR: 0.012,
  EUR: 1.1,
  GBP: 1.27,
};

// Minor unit factor per currency (e.g., cents/paise)
export const CURRENCY_MINOR_UNIT_FACTOR: Record<CurrencyCode, number> = {
  USD: 100,
  INR: 100,
  EUR: 100,
  GBP: 100,
};

// Job/Processor
export const DEFAULT_JOB_POLL_INTERVAL_MS = 10_000; // simulate frequent polling

// LLM
export const LLM_MAX_TAGS = 5;
export const LLM_SUMMARY_MAX_LENGTH = 240;

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
