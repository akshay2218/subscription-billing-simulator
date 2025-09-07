import { Request, Response, NextFunction } from 'express';
import { logger } from '../shared/logger';

export function notFoundHandler(_req: Request, res: Response) {
  return res.status(404).json({ error: 'Not Found' });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  logger.error({ err }, 'Unhandled error');
  return res.status(500).json({ error: 'Internal Server Error' });
}
