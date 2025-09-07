import { createServer } from './app';
import { env } from './shared/env';
import { logger } from './shared/logger';
import { billingProcessor } from './jobs/billing.processor';

export function startWorker() {
  const app = createServer();
  const port = env.PORT;
  app.listen(port, () => logger.info({ port }, 'Worker started'));
  billingProcessor.start();
}

if (require.main === module) startWorker();
