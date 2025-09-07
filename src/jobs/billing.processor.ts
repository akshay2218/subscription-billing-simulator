import { DEFAULT_JOB_POLL_INTERVAL_MS } from '../shared/constants';
import { SubscriptionService } from '../services/subscription.service';
import { logger } from '../shared/logger';

export class BillingProcessor {
  private readonly service: SubscriptionService;
  private timer?: ReturnType<typeof setInterval>;
  private readonly intervalMs: number;

  constructor(intervalMs: number = DEFAULT_JOB_POLL_INTERVAL_MS) {
    this.service = new SubscriptionService();
    this.intervalMs = intervalMs;
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      try {
        const processed = this.service.processDueCharges(new Date());
        if (processed.length > 0) {
          logger.info({ count: processed.length }, 'Processed recurring charges');
        }
      } catch (err) {
        logger.error({ err }, 'Billing processor error');
      }
    }, this.intervalMs);
    logger.info({ intervalMs: this.intervalMs }, 'Billing processor started');
  }

  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = undefined;
    logger.info('Billing processor stopped');
  }
}

export const billingProcessor = new BillingProcessor();


