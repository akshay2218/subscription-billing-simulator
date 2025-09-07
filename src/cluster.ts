import cluster from 'cluster';
import os from 'os';
import { startWorker } from './worker';
import { logger } from './shared/logger';

if (cluster.isPrimary) {
  const numCPUs = Math.max(1, Math.min(os.cpus().length, 4));
  logger.info({ numCPUs }, 'Starting cluster');
  for (let i = 0; i < numCPUs; i++) cluster.fork();
  cluster.on('exit', (worker) => {
    logger.warn({ worker: worker.process.pid }, 'Worker died, forking new');
    cluster.fork();
  });
} else {
  startWorker();
}
