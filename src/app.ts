import express, { Application } from 'express';
import pinoHttp from 'pino-http';
import { logger } from './shared/logger';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import routes from './routes';
import { env } from './shared/env';
import helmet from 'helmet';
import cors from 'cors';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS } from './shared/constants';

export function createServer(): Application {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(hpp());
  app.use(rateLimit({ windowMs: RATE_LIMIT_WINDOW_MS, max: RATE_LIMIT_MAX, standardHeaders: true, legacyHeaders: false }));
  app.use(express.json());
  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== 'test' }));
  app.use('/', routes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
