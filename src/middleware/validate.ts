import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
type RequestPart = 'body' | 'query' | 'params';
type RequestWithUnknown = Request & Record<RequestPart, unknown>;
export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const payload = (req as RequestWithUnknown)[part];
    const result = schema.safeParse(payload);
    if (!result.success) return res.status(400).json({ error: 'Invalid request', details: result.error.flatten() });
    (req as RequestWithUnknown)[part] = result.data as unknown;
    return next();
  };
}
