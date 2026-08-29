import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();
  req.headers['x-request-id'] = requestId;
  res.setHeader('X-Request-ID', requestId);

  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logEntry = {
      timestamp: new Date().toISOString(),
      requestId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: duration,
      ip: req.ip || req.socket.remoteAddress,
    };
    if (res.statusCode >= 400) {
      console.warn(`[HTTP ERROR] ${JSON.stringify(logEntry)}`);
    } else {
      console.log(`[HTTP INFO] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms) [${requestId}]`);
    }
  });

  next();
}
